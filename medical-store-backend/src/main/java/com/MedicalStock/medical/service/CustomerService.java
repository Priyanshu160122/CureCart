package com.MedicalStock.medical.service;

import com.MedicalStock.medical.dao.CustomerDao;
import com.MedicalStock.medical.model.Customer;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
public class CustomerService {

    @Autowired
    private CustomerDao customerDao;

    private final ObjectMapper objectMapper = new ObjectMapper();

    // Add a new customer
    public Customer addCustomer(Customer customer) {
        return customerDao.save(customer);
    }

    // Get all customers
    public List<Customer> getAllCustomers() {
        return customerDao.findAll();
    }

    // Get revenue and medicines aggregated by date
    public List<Map<String, Object>> getRevenueAndMedicinesByDateRange(LocalDateTime startDate,
                                                                       LocalDateTime endDate) {
        List<Customer> customers = customerDao.findByBillTimeBetween(startDate, endDate);

        Map<String, Map<String, Object>> resultMap = new LinkedHashMap<>();
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("dd-MM-yyyy");

        for (Customer customer : customers) {
            try {
                if (customer.getBillTime() == null) continue;

                String billDate = customer.getBillTime().format(formatter);
                resultMap.putIfAbsent(billDate, new HashMap<>());
                Map<String, Object> dayData = resultMap.get(billDate);

                // --- Total Revenue Aggregation ---
                BigDecimal currentRevenue = (BigDecimal) dayData.getOrDefault("totalRevenue", BigDecimal.ZERO);
                BigDecimal customerRevenue = customer.getBillAmount() != null ? customer.getBillAmount() : BigDecimal.ZERO;
                dayData.put("totalRevenue", currentRevenue.add(customerRevenue));

                // --- Medicines Aggregation ---
                Map<String, Map<String, Object>> medicineMap = new HashMap<>();
                List<Map<String, Object>> existingMedicines =
                        (List<Map<String, Object>>) dayData.getOrDefault("medicines", new ArrayList<>());
                for (Map<String, Object> m : existingMedicines) {
                    medicineMap.put((String) m.get("key"), new HashMap<>(m));
                }

                // Parse items JSON safely
                String itemsJson = customer.getItems();
                if (itemsJson != null && !itemsJson.isEmpty()) {
                    List<Map<String, Object>> items = objectMapper.readValue(
                            itemsJson,
                            new TypeReference<List<Map<String, Object>>>() {}
                    );

                    for (Map<String, Object> item : items) {
                        String medicineName = String.valueOf(item.get("medicine"));
                        int quantity = Integer.parseInt(String.valueOf(item.getOrDefault("quantity", 0)));
                        BigDecimal unitPrice = new BigDecimal(String.valueOf(item.getOrDefault("unitPrice", 0)));
                        BigDecimal discountPercent = new BigDecimal(String.valueOf(item.getOrDefault("discount", 0)));

                        // Calculate total price after applying percentage discount
                        BigDecimal totalPrice = unitPrice
                                .multiply(BigDecimal.valueOf(quantity))
                                .multiply(BigDecimal.ONE.subtract(discountPercent.divide(BigDecimal.valueOf(100))));

                        Map<String, Object> medData = medicineMap.getOrDefault(medicineName, new HashMap<>());
                        medData.put("key", medicineName);

                        int currentQty = medData.get("quantity") != null ? ((Number) medData.get("quantity")).intValue() : 0;
                        BigDecimal currentPrice = medData.get("price") != null ? (BigDecimal) medData.get("price") : BigDecimal.ZERO;

                        medData.put("quantity", currentQty + quantity);
                        medData.put("price", currentPrice.add(totalPrice));

                        medicineMap.put(medicineName, medData);
                    }
                }

                dayData.put("medicines", new ArrayList<>(medicineMap.values()));

            } catch (Exception e) {
                System.err.println("Skipping customerId " + customer.getCustomerId() + " due to error: " + e.getMessage());
                e.printStackTrace();
            }
        }

        // Prepare final result list
        List<Map<String, Object>> finalResult = new ArrayList<>();
        for (Map.Entry<String, Map<String, Object>> entry : resultMap.entrySet()) {
            Map<String, Object> dayObj = new LinkedHashMap<>();
            dayObj.put(entry.getKey(), entry.getValue());
            finalResult.add(dayObj);
        }

        return finalResult;
    }

}





