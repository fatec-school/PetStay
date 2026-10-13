package com.petstay.booking.config;

import com.petstay.booking.domain.integration.BookingEventPublisher;
import com.petstay.booking.domain.integration.PetIntegration;
import com.petstay.booking.domain.irepositories.BookingRepository;
import com.petstay.booking.domain.irepositories.CapacityRepository;
import com.petstay.booking.domain.irepositories.CatalogRepository;
import com.petstay.booking.domain.irepositories.OccupancyRepository;
import com.petstay.booking.domain.irepositories.TransactionRunner;
import com.petstay.booking.domain.services.AvailabilityService;
import com.petstay.booking.domain.services.BookingService;
import com.petstay.booking.domain.services.CapacityService;
import com.petstay.booking.domain.services.CatalogService;
import com.petstay.booking.domain.services.ReportService;
import com.petstay.booking.domain.services.ScheduleService;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.Clock;

@Configuration
public class BookingServiceConfig {

    @Bean
    public Clock clock() {
        return Clock.systemDefaultZone();
    }

    @Bean
    public BookingService bookingService(
            BookingRepository bookingRepository,
            CatalogRepository catalogRepository,
            OccupancyRepository occupancyRepository,
            CapacityRepository capacityRepository,
            TransactionRunner transactionRunner,
            PetIntegration petIntegration,
            BookingEventPublisher eventPublisher,
            Clock clock) {
        return new BookingService(bookingRepository, catalogRepository, occupancyRepository, capacityRepository,
                transactionRunner, petIntegration, eventPublisher, clock);
    }

    @Bean
    public ScheduleService scheduleService(
            BookingRepository bookingRepository,
            BookingEventPublisher eventPublisher,
            Clock clock) {
        return new ScheduleService(bookingRepository, eventPublisher, clock);
    }

    @Bean
    public AvailabilityService availabilityService(
            OccupancyRepository occupancyRepository,
            CapacityRepository capacityRepository) {
        return new AvailabilityService(occupancyRepository, capacityRepository);
    }

    @Bean
    public CapacityService capacityService(CapacityRepository capacityRepository) {
        return new CapacityService(capacityRepository);
    }

    @Bean
    public CatalogService catalogService(CatalogRepository catalogRepository) {
        return new CatalogService(catalogRepository);
    }

    @Bean
    public ReportService reportService(
            BookingRepository bookingRepository,
            OccupancyRepository occupancyRepository,
            CapacityRepository capacityRepository,
            AvailabilityService availabilityService,
            Clock clock) {
        return new ReportService(bookingRepository, occupancyRepository, capacityRepository, availabilityService,
                clock);
    }

}
