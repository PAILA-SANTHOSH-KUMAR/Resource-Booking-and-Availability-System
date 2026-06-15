package com.project.resourcebooking.config;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.project.resourcebooking.entity.Resource;
import com.project.resourcebooking.entity.User;
import com.project.resourcebooking.repository.ResourceRepository;
import com.project.resourcebooking.repository.UserRepository;

@Configuration
public class DataSeeder {

    @Bean
    CommandLineRunner seedResources(
            ResourceRepository resourceRepository,
            UserRepository userRepository,
            PasswordEncoder passwordEncoder) {
        return args -> {
            if (userRepository.findByEmail("admin@resource.local").isEmpty()) {
                User admin = new User();
                admin.setName("System Admin");
                admin.setEmail("admin@resource.local");
                admin.setPassword(passwordEncoder.encode("admin123"));
                admin.setRole("ADMIN");
                userRepository.save(admin);
            }

            if (resourceRepository.count() > 0) {
                return;
            }

            resourceRepository.save(new Resource("Meeting Room A", "Room", 12, "Block A - Floor 1",
                    "Quiet room with display and whiteboard"));
            resourceRepository.save(new Resource("Conference Room", "Room", 30, "Admin Block",
                    "Large room for reviews and presentations"));
            resourceRepository.save(new Resource("Computer Lab", "Lab", 40, "CS Block - Floor 2",
                    "Desktop lab for programming sessions"));
            resourceRepository.save(new Resource("AI Research Lab", "Lab", 20, "Research Wing",
                    "GPU workstations for AI/ML work"));
            resourceRepository.save(new Resource("Projector Kit", "Equipment", 1, "Store Room",
                    "Portable projector with HDMI cable"));
            resourceRepository.save(new Resource("3D Printer", "Equipment", 1, "Innovation Lab",
                    "FDM printer for prototype jobs"));
            resourceRepository.save(new Resource("Seminar Hall", "Hall", 100, "Main Building",
                    "Auditorium-style hall for events"));
        };
    }
}
