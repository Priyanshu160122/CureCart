package com.MedicalStock.medical.controller;

import com.MedicalStock.medical.model.MedicineStock;
import com.MedicalStock.medical.service.AddStockService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("medical")
@CrossOrigin(origins = "http://localhost:4200")
public class AddStockController {

    @Autowired
    AddStockService addStockService;

    @PostMapping("/medicineStock")
    public MedicineStock addmedicine(@RequestBody MedicineStock medicineStock) {
        return addStockService.addmedicine(medicineStock);
    }

    @GetMapping("/record")
    public List<MedicineStock> getAllMedicineStock(
            @RequestParam(required = false) Integer id,
            @RequestParam(required = false) String type) {
        return addStockService.getAllMedicines();
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateMedicine(@PathVariable Integer id, @RequestBody MedicineStock medicineStock) {
        try {
            MedicineStock updated = addStockService.updateMedicine(id, medicineStock);
            return ResponseEntity.ok(updated);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping("/searchMedicines")
    public List<MedicineStock> searchMedicines(@RequestParam("query") String query) {
        return addStockService.searchMedicines(query);
    }

    @GetMapping("/medicineDetails")
    public ResponseEntity<MedicineStock> getMedicineDetails(@RequestParam("name") String name) {
        Optional<MedicineStock> med = addStockService.getMedicineByName(name);
        return med.map(ResponseEntity::ok).orElseGet(() -> ResponseEntity.notFound().build());
    }

    @GetMapping("/stockAlerts")
    public List<MedicineStock> getStockAlerts() {
        return addStockService.getStockAlerts();
    }

    @PostMapping("/processBill")
    public ResponseEntity<Map<String, String>> processBill(@RequestBody List<Map<String, Object>> items) {
        try {
            addStockService.processBillingItems(items);
            Map<String, String> response = new HashMap<>();
            response.put("message", "Stock updated successfully.");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }




}
