package com.MedicalStock.medical.controller;

import com.MedicalStock.medical.model.Customer;
import com.MedicalStock.medical.service.CustomerService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("bill")
@CrossOrigin(origins = "http://localhost:4200")
public class CustomerController {

    @Autowired
    private CustomerService customerService;

    @PostMapping("/addCustomer")
    public Customer addCustomer(@RequestBody Customer customer) {
        return customerService.addCustomer(customer);
    }

    @GetMapping("/getAllCustomers")
    public List<Customer> getAllCustomers() {
        return customerService.getAllCustomers();
    }

    @GetMapping("/revenue")
    public List<Map<String, Object>> getRevenue(
            @RequestParam(required = true) String startDate,
            @RequestParam(required = true) String endDate) {

        if (startDate == null || endDate == null) {
            throw new IllegalArgumentException("startDate and endDate query parameters are required");
        }

        LocalDateTime start = LocalDateTime.parse(startDate.trim());
        LocalDateTime end = LocalDateTime.parse(endDate.trim());
        return customerService.getRevenueAndMedicinesByDateRange(start, end);
    }



}