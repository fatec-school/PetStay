//   k6 run k6/concurrency-test.js
import http from 'k6/http';
import { check, sleep } from 'k6';
import { Counter } from 'k6/metrics';

const BASE_URL = __ENV.BASE_URL || 'http://localhost:8080';
const DATE = __ENV.DATE || '2026-12-24';
const CAPACITY = Number(__ENV.CAPACITY || 20);
const REQUESTS = Number(__ENV.REQUESTS || 30);
const ADMIN_PASSWORD = __ENV.ADMIN_PASSWORD || 'petstay123';

const POLL_ATTEMPTS = Number(__ENV.POLL_ATTEMPTS || 20);
const POLL_INTERVAL = Number(__ENV.POLL_INTERVAL || 0.5);

const confirmed = new Counter('bookings_confirmed');
const soldOut = new Counter('bookings_sold_out');
const cancelled = new Counter('bookings_cancelled');
const pollingTimeout = new Counter('bookings_polling_timeout');
const unexpectedError = new Counter('unexpected_error');

export const options = {
    setupTimeout: '120s',
    scenarios: {
        simultaneous_booking: {
            executor: 'shared-iterations',
            vus: REQUESTS,
            iterations: REQUESTS,
            maxDuration: '60s',
        },
    },
};

const json = { 'Content-Type': 'application/json' };
const auth = (token) => ({ headers: { ...json, Authorization: `Bearer ${token}` } });

function dayAvailability() {
    const res = http.get(`${BASE_URL}/availability?month=${DATE.substring(0, 7)}`);
    return JSON.parse(res.body).find((d) => d.date === DATE);
}

export function setup() {
    const admin = http.post(`${BASE_URL}/auth/login`,
        JSON.stringify({ email: 'admin@petstay.com', password: ADMIN_PASSWORD }), { headers: json });
    const adminToken = JSON.parse(admin.body).token;

    const previousCapacity = JSON.parse(http.get(`${BASE_URL}/capacity`, auth(adminToken)).body).dailyCapacity;
    http.put(`${BASE_URL}/capacity`, JSON.stringify({ dailyCapacity: CAPACITY }), auth(adminToken));

    let daycare = JSON.parse(http.get(`${BASE_URL}/services`).body).find((s) => s.category === 'DAYCARE');
    if (!daycare) {
        daycare = JSON.parse(http.post(`${BASE_URL}/services`, JSON.stringify({
            name: 'Creche', description: 'Das 7h às 19h.', category: 'DAYCARE', price: 85,
        }), auth(adminToken)).body);
    }
    const before = dayAvailability();

    const run = Date.now();
    const clients = [];
    for (let i = 1; i <= REQUESTS; i++) {
        const register = http.post(`${BASE_URL}/auth/register`, JSON.stringify({
            name: `Cliente k6 ${i}`,
            email: `k6-${run}-${i}@teste.com`,
            password: 'teste123',
        }), { headers: json });
        const token = JSON.parse(register.body).token;
        const pet = http.post(`${BASE_URL}/pets`,
            JSON.stringify({ name: `Pet ${i}`, species: 'DOG', size: 'MEDIUM' }), auth(token));
        clients.push({ token, petId: JSON.parse(pet.body).id });
    }

    return { adminToken, previousCapacity, daycareId: daycare.id, bookedBefore: before.booked, clients };
}

export default function (data) {
    const client = data.clients[__VU - 1];
    const payload = JSON.stringify({
        petId: client.petId,
        stayId: data.daycareId,
        startDate: DATE,
        endDate: DATE,
    });

    const resBooking = http.post(`${BASE_URL}/bookings`, payload, auth(client.token));

    if (resBooking.status === 409) {
        soldOut.add(1);
        return;
    }

    const ok = check(resBooking, {
        'reserva aceita (202)': (r) => r.status === 202,
    });
    if (!ok) {
        unexpectedError.add(1);
        return;
    }

    const bookingId = JSON.parse(resBooking.body).id;

    let finalStatus = null;
    for (let i = 0; i < POLL_ATTEMPTS; i++) {
        sleep(POLL_INTERVAL);

        const resStatus = http.get(`${BASE_URL}/bookings/${bookingId}`, auth(client.token));
        if (resStatus.status !== 200) continue;

        const status = JSON.parse(resStatus.body).status;
        if (status === 'CONFIRMED' || status === 'CANCELLED') {
            finalStatus = status;
            break;
        }
    }

    if (finalStatus === 'CONFIRMED') {
        confirmed.add(1);
    } else if (finalStatus === 'CANCELLED') {
        cancelled.add(1);
    } else {
        pollingTimeout.add(1);
    }
}

export function teardown(data) {
    const after = dayAvailability();
    const freeBefore = Math.max(0, CAPACITY - data.bookedBefore);
    const expected = Math.min(freeBefore, REQUESTS);

    http.put(`${BASE_URL}/capacity`, JSON.stringify({ dailyCapacity: data.previousCapacity }),
        auth(data.adminToken));

    console.log('====================================');
    console.log(`Dia disputado:            ${DATE}`);
    console.log(`Capacidade do teste:      ${CAPACITY}`);
    console.log(`Já reservadas antes:      ${data.bookedBefore}`);
    console.log(`Requisições enviadas:     ${REQUESTS}`);
    console.log(`Reservadas no banco:      ${after.booked}`);
    console.log('====================================');
    console.log('Confira nas métricas finais do k6:');
    console.log(`  bookings_confirmed       → deve ser ${expected}`);
    console.log(`  bookings_sold_out        → deve ser ${REQUESTS - expected}`);
    console.log('  bookings_polling_timeout → deve ser 0 (se não for, aumente POLL_ATTEMPTS)');
    console.log('====================================');

    if (after.booked > CAPACITY) {
        console.error('FALHA: a lotação passou da capacidade — a transação não está protegendo contra concorrência.');
    } else if (after.booked !== data.bookedBefore + expected) {
        console.error(`ATENÇÃO: ${after.booked} vagas ocupadas, esperado ${data.bookedBefore + expected}.`);
    } else {
        console.log('Ocupação final bateu com o esperado.');
    }
}
