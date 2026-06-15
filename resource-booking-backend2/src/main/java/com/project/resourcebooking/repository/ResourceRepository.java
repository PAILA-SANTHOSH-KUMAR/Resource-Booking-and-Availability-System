package com.project.resourcebooking.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.project.resourcebooking.entity.Resource;

public interface ResourceRepository extends JpaRepository<Resource, Long> {

    List<Resource> findByActiveTrueOrderByNameAsc();

    List<Resource> findByCategoryIgnoreCaseAndActiveTrueOrderByNameAsc(String category);
}
