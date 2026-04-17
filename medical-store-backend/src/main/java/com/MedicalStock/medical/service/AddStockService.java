package com.MedicalStock.medical.service;

import com.MedicalStock.medical.dao.AddStockDao;
import com.MedicalStock.medical.model.MedicineStock;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Service
public class AddStockService {

    @Autowired
    private AddStockDao addStockDao;

    @Transactional
    public MedicineStock addmedicine(MedicineStock medicineStock) {
        return addStockDao.save(medicineStock);
    }

    public List<MedicineStock> getAllMedicines() {
        return addStockDao.findAll();
    }

    public MedicineStock updateMedicine(Integer id, MedicineStock medicineStock) {
        Optional<MedicineStock> optionalMedicine = addStockDao.findById(id);
        if (optionalMedicine.isPresent()) {
            MedicineStock existing = optionalMedicine.get();
            existing.setMedicineName(medicineStock.getMedicineName());
            existing.setBatchNumber(medicineStock.getBatchNumber());
            existing.setManufacturingDate(medicineStock.getManufacturingDate());
            existing.setExpiryDate(medicineStock.getExpiryDate());
            existing.setStockCount(medicineStock.getStockCount());
            existing.setPrice(medicineStock.getPrice());
            existing.setSupplier(medicineStock.getSupplier());
            existing.setCategory(medicineStock.getCategory());
            existing.setDescription(medicineStock.getDescription());
            existing.setDiscount(medicineStock.getDiscount());
            return addStockDao.save(existing);
        } else {
            throw new RuntimeException("Medicine with ID " + id + " not found.");
        }
    }

    public List<MedicineStock> searchMedicines(String query) {
        return addStockDao.findByMedicineNameContainingIgnoreCase(query);
    }

    public Optional<MedicineStock> getMedicineByName(String name) {
        return addStockDao.findFirstByMedicineNameIgnoreCase(name);
    }

    public List<MedicineStock> getStockAlerts() {
        return addStockDao.findCriticalLowOrExpiringStock();
    }

    @Transactional
    public void processBillingItems(List<Map<String, Object>> items) {
        for (Map<String, Object> item : items) {
            String medName = (String) item.get("medicineName");
            int qty = parseIntOrDefault(item.get("stockCount"));
            String unitType = (String) item.get("unitType");

            if (unitType == null) throw new RuntimeException("unitType is missing for " + medName);

            Optional<MedicineStock> optional = addStockDao.findFirstByMedicineNameIgnoreCase(medName);
            if (optional.isEmpty()) throw new RuntimeException("Medicine not found: " + medName);

            MedicineStock med = optional.get();

            int stockCount = parseIntOrDefault(med.getStockCount());
            int packetsCount = Optional.ofNullable(med.getPacketsCount()).orElse(0);
            int tabletsCount = Optional.ofNullable(med.getTabletsCount()).orElse(0);
            int packetsPerBox = Optional.ofNullable(med.getPacketsPerBox()).orElse(1);
            int tabletsPerPacket = Optional.ofNullable(med.getTabletsPerPacket()).orElse(1);

            switch (unitType.toLowerCase()) {
                case "units": { // Means full boxes
                    if (qty > stockCount) throw new RuntimeException("Insufficient boxes for " + medName);
                    stockCount -= qty;
                    break;
                }
                case "packets": {
                    int totalPacketsAvailable = packetsCount + stockCount * packetsPerBox;
                    if (qty > totalPacketsAvailable)
                        throw new RuntimeException("Insufficient packets for " + medName);

                    // Use open packets first
                    int packetsFromOpen = Math.min(qty, packetsCount);
                    packetsCount -= packetsFromOpen;
                    qty -= packetsFromOpen;

                    if (qty > 0) {
                        // Need to open more boxes for remaining packets
                        int boxesToOpen = (int) Math.ceil((double) qty / packetsPerBox);
                        if (boxesToOpen > stockCount)
                            throw new RuntimeException("Not enough boxes to open for packets for " + medName);

                        stockCount -= boxesToOpen;
                        int newPackets = boxesToOpen * packetsPerBox;
                        int packetsUsed = qty;
                        packetsCount = newPackets - packetsUsed;
                        // No touch to tabletsCount (remains as-is)
                    }
                    break;
                }
                case "tablets": {
                    if (qty <= tabletsCount) {
                        // Enough loose tablets available
                        tabletsCount -= qty;
                    } else {
                        // Need more than loose tablets
                        int remaining = qty - tabletsCount;
                        tabletsCount = 0;  // Use all loose tablets first

                        // If open packets available to open
                        if (packetsCount > 0) {
                            packetsCount -= 1;  // Open one packet
                            int tabletsInPacket = tabletsPerPacket;

                            if (remaining <= tabletsInPacket) {
                                // Requested tablets fit in one newly opened packet
                                tabletsCount = tabletsInPacket - remaining;
                                remaining = 0;
                            } else {
                                // Need more tablets than one packet
                                remaining -= tabletsInPacket;
                                tabletsCount = 0;
                            }
                        }

                        if (remaining > 0) {
                            // Need to open boxes if tablets still not fulfilled
                            int tabletsPerBox = packetsPerBox * tabletsPerPacket;
                            int boxesToOpen = (int) Math.ceil((double) remaining / tabletsPerBox);
                            if (boxesToOpen > stockCount)
                                throw new RuntimeException("Insufficient boxes for " + medName);

                            stockCount -= boxesToOpen;
                            int totalNewTablets = boxesToOpen * tabletsPerBox;
                            int leftover = totalNewTablets - remaining;

                            // Update open packets and tablets count from leftovers
                            packetsCount += leftover / tabletsPerPacket;
                            tabletsCount += leftover % tabletsPerPacket;

                            // Normalize packet/tablet counts
                            if (tabletsCount >= tabletsPerPacket) {
                                packetsCount += tabletsCount / tabletsPerPacket;
                                tabletsCount = tabletsCount % tabletsPerPacket;
                            }
                            if (packetsCount >= packetsPerBox) {
                                stockCount += packetsCount / packetsPerBox;
                                packetsCount = packetsCount % packetsPerBox;
                            }
                        }
                    }
                    break;
                }

                default:
                    throw new RuntimeException("Invalid unitType: " + unitType);
            }

            // Final: never allow packets/tablets to overflow their box/packet limits!
            if (packetsCount < 0) packetsCount = 0;
            if (packetsCount >= packetsPerBox && packetsPerBox > 0) {
                stockCount += packetsCount / packetsPerBox;
                packetsCount = packetsCount % packetsPerBox;
            }
            if (tabletsCount < 0) tabletsCount = 0;
            if (tabletsCount >= tabletsPerPacket && tabletsPerPacket > 0) {
                packetsCount += tabletsCount / tabletsPerPacket;
                tabletsCount = tabletsCount % tabletsPerPacket;
                if (packetsCount >= packetsPerBox && packetsPerBox > 0) {
                    stockCount += packetsCount / packetsPerBox;
                    packetsCount = packetsCount % packetsPerBox;
                }
            }

            med.setStockCount(String.valueOf(stockCount));
            med.setPacketsCount(packetsCount);
            med.setTabletsCount(tabletsCount);
            addStockDao.save(med);
        }
    }

    private int parseIntOrDefault(Object obj) {
        try {
            return obj == null ? 0 : Integer.parseInt(obj.toString());
        } catch (Exception e) {
            return 0;
        }
    }


}
