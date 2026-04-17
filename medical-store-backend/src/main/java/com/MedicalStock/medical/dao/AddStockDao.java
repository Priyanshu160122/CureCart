package com.MedicalStock.medical.dao;

import com.MedicalStock.medical.model.MedicineStock;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface AddStockDao extends JpaRepository<MedicineStock, Integer> {
    List<MedicineStock> findByMedicineNameContainingIgnoreCase(String name);
    Optional<MedicineStock> findFirstByMedicineNameIgnoreCase(String name);


    @Query(value = """
        SELECT * 
        FROM medicine_stock 
        WHERE stock_count ~ '^[0-9]+$'
          AND (
            CAST(stock_count AS INTEGER) < 30
            OR TO_DATE(expiry_date, 'YYYY-MM-DD') <= CURRENT_DATE + INTERVAL '60 days'
          )
        """, nativeQuery = true)
    List<MedicineStock> findCriticalLowOrExpiringStock();
    @Modifying
    @Query(value = "UPDATE medicine_stock SET stock_count = CAST(stock_count AS INTEGER) - :quantity WHERE LOWER(medicine_name) = LOWER(:medicineName)", nativeQuery = true)
    void decrementStock(@Param("medicineName") String medicineName, @Param("quantity") int quantity);




}
