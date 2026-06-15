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
@RequestMapping("/api/bookings")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:5174", "http://localhost:8000"})
public class BookingController {

    private final BookingRepository bookingRepository;
    private final ResourceRepository resourceRepository;

    public BookingController(BookingRepository bookingRepository, ResourceRepository resourceRepository) {
        this.bookingRepository = bookingRepository;
        this.resourceRepository = resourceRepository;
    }

    @GetMapping
    public List<Booking> getBookings() {
        return bookingRepository.findAll()
                .stream()
                .sorted(Comparator.comparing(Booking::getDate).thenComparing(Booking::getStartTime))
                .toList();
    }

    @GetMapping("/recent")
    public List<Booking> getRecentBookings() {
        return bookingRepository.findTop5ByOrderByIdDesc();
    }

    @GetMapping("/availability")
    public ResponseEntity<?> checkAvailability(
            @RequestParam String resourceId,
            @RequestParam String date,
            @RequestParam String startTime,
            @RequestParam String endTime) {

        ResponseEntity<?> validation = validateBooking(resourceId, date, startTime, endTime);
        if (validation != null) {
            return validation;
        }

        return ResponseEntity.ok(Map.of("available", isAvailable(resourceId, date, startTime, endTime)));
    }

    @PostMapping
    public ResponseEntity<?> addBooking(@RequestBody Booking booking) {
        ResponseEntity<?> validation = validateBooking(
                booking.getResourceId(),
                booking.getDate(),
                booking.getStartTime(),
                booking.getEndTime());

        if (validation != null) {
            return validation;
        }

        if (!isAvailable(booking.getResourceId(), booking.getDate(), booking.getStartTime(), booking.getEndTime())) {
            return ResponseEntity.status(409).body(Map.of("message", "This resource is already booked for that slot"));
        }

        Resource resource = resourceRepository.findById(Long.parseLong(booking.getResourceId())).orElseThrow();
        booking.setResourceName(resource.getName());
        booking.setSlot(booking.getStartTime() + " - " + booking.getEndTime());

        return ResponseEntity.ok(bookingRepository.save(booking));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteBooking(@PathVariable Long id) {
        if (!bookingRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }

        bookingRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    private ResponseEntity<?> validateBooking(String resourceId, String date, String startTime, String endTime) {
        if (resourceId == null || date == null || startTime == null || endTime == null
                || resourceId.isBlank() || date.isBlank() || startTime.isBlank() || endTime.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Resource, date, start time and end time are required"));
        }

        Long parsedResourceId;

        try {
            parsedResourceId = Long.parseLong(resourceId);
        } catch (Exception ex) {
            return ResponseEntity.badRequest().body(Map.of("message", "Resource id must be numeric"));
        }

        if (!resourceRepository.existsById(parsedResourceId)) {
            return ResponseEntity.badRequest().body(Map.of("message", "Selected resource does not exist"));
        }

        LocalTime requestedStart;
        LocalTime requestedEnd;

        try {
            requestedStart = LocalTime.parse(startTime);
            requestedEnd = LocalTime.parse(endTime);
        } catch (Exception ex) {
            return ResponseEntity.badRequest().body(Map.of("message", "Time must use HH:mm format"));
        }

        if (!requestedStart.isBefore(requestedEnd)) {
            return ResponseEntity.badRequest().body(Map.of("message", "End time must be after start time"));
        }

        return null;
    }

    private boolean isAvailable(String resourceId, String date, String startTime, String endTime) {
        LocalTime requestedStart = LocalTime.parse(startTime);
        LocalTime requestedEnd = LocalTime.parse(endTime);

        return bookingRepository.findByResourceIdAndDate(resourceId, date)
                .stream()
                .noneMatch(booking -> {
                    LocalTime existingStart = parseExistingTime(booking.getStartTime());
                    LocalTime existingEnd = parseExistingTime(booking.getEndTime());
                    if (existingStart == null || existingEnd == null) {
                        return false;
                    }
                    return requestedStart.isBefore(existingEnd) && requestedEnd.isAfter(existingStart);
                });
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
