package com.project.resourcebooking.controller;

import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.Comparator;
import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.project.resourcebooking.entity.Booking;
import com.project.resourcebooking.entity.Resource;
import com.project.resourcebooking.repository.BookingRepository;
import com.project.resourcebooking.repository.ResourceRepository;

@RestController
@RequestMapping("/api/resources")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:5174", "http://localhost:8000"})
public class ResourceController {

    private final ResourceRepository resourceRepository;
    private final BookingRepository bookingRepository;

    public ResourceController(ResourceRepository resourceRepository, BookingRepository bookingRepository) {
        this.resourceRepository = resourceRepository;
        this.bookingRepository = bookingRepository;
    }

    @GetMapping
    public List<Resource> getResources(@RequestParam(required = false) String category) {
        if (category != null && !category.isBlank() && !"All".equalsIgnoreCase(category)) {
            return resourceRepository.findByCategoryIgnoreCaseAndActiveTrueOrderByNameAsc(category);
        }

        return resourceRepository.findByActiveTrueOrderByNameAsc();
    }

    @PostMapping
    public ResponseEntity<?> addResource(@RequestBody Resource resource) {
        if (resource.getName() == null || resource.getName().isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Resource name is required"));
        }

        if (resource.getCategory() == null || resource.getCategory().isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Category is required"));
        }

        if (resource.getActive() == null) {
            resource.setActive(true);
        }

        return ResponseEntity.ok(resourceRepository.save(resource));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateResource(@PathVariable Long id, @RequestBody Resource input) {
        Resource resource = resourceRepository.findById(id).orElse(null);

        if (resource == null) {
            return ResponseEntity.notFound().build();
        }

        resource.setName(input.getName());
        resource.setCategory(input.getCategory());
        resource.setCapacity(input.getCapacity());
        resource.setLocation(input.getLocation());
        resource.setDescription(input.getDescription());
        resource.setActive(input.getActive() == null || input.getActive());

        return ResponseEntity.ok(resourceRepository.save(resource));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteResource(@PathVariable Long id) {
        Resource resource = resourceRepository.findById(id).orElse(null);

        if (resource == null) {
            return ResponseEntity.notFound().build();
        }

        resource.setActive(false);
        resourceRepository.save(resource);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{id}/availability")
    public ResponseEntity<?> checkAvailability(
            @PathVariable Long id,
            @RequestParam String date,
            @RequestParam String startTime,
            @RequestParam String endTime) {

        if (!resourceRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }

        boolean available = isResourceAvailable(id, date, startTime, endTime);
        return ResponseEntity.ok(Map.of("available", available));
    }

    @GetMapping("/recommendations")
    public List<Resource> getRecommendations(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) Integer capacity,
            @RequestParam(required = false) String date,
            @RequestParam(required = false) String startTime,
            @RequestParam(required = false) String endTime) {

        return resourceRepository.findByActiveTrueOrderByNameAsc()
                .stream()
                .filter(resource -> category == null || category.isBlank()
                        || "All".equalsIgnoreCase(category)
                        || resource.getCategory().equalsIgnoreCase(category))
                .filter(resource -> capacity == null || resource.getCapacity() == null || resource.getCapacity() >= capacity)
                .filter(resource -> date == null || startTime == null || endTime == null
                        || isResourceAvailable(resource.getId(), date, startTime, endTime))
                .sorted(Comparator
                        .comparing((Resource resource) -> score(resource, category, capacity))
                        .thenComparing(Resource::getName))
                .limit(5)
                .toList();
    }

    private int score(Resource resource, String category, Integer capacity) {
        int score = 0;

        if (category != null && !category.isBlank() && resource.getCategory().equalsIgnoreCase(category)) {
            score -= 20;
        }

        if (capacity != null && resource.getCapacity() != null) {
            score += Math.abs(resource.getCapacity() - capacity);
        }

        return score;
    }

    private boolean isResourceAvailable(Long resourceId, String date, String startTime, String endTime) {
        LocalTime requestedStart = LocalTime.parse(startTime);
        LocalTime requestedEnd = LocalTime.parse(endTime);

        return bookingRepository.findByResourceIdAndDate(String.valueOf(resourceId), date)
                .stream()
                .noneMatch(booking -> overlaps(requestedStart, requestedEnd, booking));
    }

    private boolean overlaps(LocalTime requestedStart, LocalTime requestedEnd, Booking booking) {
        LocalTime existingStart = parseExistingTime(booking.getStartTime());
        LocalTime existingEnd = parseExistingTime(booking.getEndTime());
        if (existingStart == null || existingEnd == null) {
            return false;
        }
        return requestedStart.isBefore(existingEnd) && requestedEnd.isAfter(existingStart);
    }

    private LocalTime parseExistingTime(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }

        try {
            return LocalTime.parse(value);
        } catch (Exception ignored) {
            return LocalTime.parse(value.toUpperCase(), DateTimeFormatter.ofPattern("h:mm a"));
        }
    }
}
