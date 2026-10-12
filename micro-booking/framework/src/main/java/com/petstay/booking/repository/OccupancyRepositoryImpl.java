package com.petstay.booking.repository;

import com.petstay.booking.domain.irepositories.OccupancyRepository;
import com.petstay.booking.repository.orm.DayOccupancyOrmMongo;
import com.mongodb.client.result.UpdateResult;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.data.mongodb.core.query.Update;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.Map;
import java.util.stream.Collectors;

@Repository
public class OccupancyRepositoryImpl implements OccupancyRepository {

    private static final String BOOKED = "booked";

    private final MongoTemplate mongoTemplate;

    public OccupancyRepositoryImpl(MongoTemplate mongoTemplate) {
        this.mongoTemplate = mongoTemplate;
    }

    @Override
    public boolean occupy(LocalDate day, int capacity) {
        String id = day.toString();
        mongoTemplate.upsert(
                Query.query(Criteria.where("_id").is(id)),
                new Update().setOnInsert(BOOKED, 0),
                DayOccupancyOrmMongo.class);

        UpdateResult result = mongoTemplate.updateFirst(
                Query.query(Criteria.where("_id").is(id).and(BOOKED).lt(capacity)),
                new Update().inc(BOOKED, 1),
                DayOccupancyOrmMongo.class);
        return result.getModifiedCount() == 1;
    }

    @Override
    public void release(LocalDate day) {
        mongoTemplate.updateFirst(
                Query.query(Criteria.where("_id").is(day.toString()).and(BOOKED).gt(0)),
                new Update().inc(BOOKED, -1),
                DayOccupancyOrmMongo.class);
    }

    @Override
    public Map<LocalDate, Integer> findPeriod(LocalDate start, LocalDate end) {
        Query query = Query.query(Criteria.where("_id").gte(start.toString()).lte(end.toString()));
        return mongoTemplate.find(query, DayOccupancyOrmMongo.class).stream()
                .collect(Collectors.toMap(o -> LocalDate.parse(o.id()), DayOccupancyOrmMongo::booked));
    }
}
