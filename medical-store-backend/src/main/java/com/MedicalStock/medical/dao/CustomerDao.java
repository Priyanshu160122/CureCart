package com.MedicalStock.medical.dao;

import com.MedicalStock.medical.model.Customer;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface CustomerDao extends JpaRepository<Customer, Long> {
    List<Customer> findByBillTimeBetween(LocalDateTime startDate, LocalDateTime endDate);

}