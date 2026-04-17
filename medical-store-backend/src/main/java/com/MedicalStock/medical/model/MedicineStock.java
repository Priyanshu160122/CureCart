package com.MedicalStock.medical.model;

import jakarta.persistence.*;

@Entity
@Table(name = "medicine_stock")
public class MedicineStock {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer stockid;

    @Column(name = "medicine_name")
    private String medicineName;

    @Column(name = "batch_number")
    private String batchNumber;

    @Column(name = "manufacturing_date")
    private String manufacturingDate;

    @Column(name = "expiry_date")
    private String expiryDate;

    @Column(name = "stock_count")
    private String stockCount;

    @Column(name = "price")
    private String price;

    @Column(name = "supplier")
    private String supplier;

    @Column(name = "category")
    private String category;

    @Column(name = "description")
    private String description;

    @Column(name = "discount")
    private String discount;

    @Column(name = "packets_per_box")
    private Integer packetsPerBox;

    @Column(name = "tablets_per_packet")
    private Integer tabletsPerPacket;

    @Column(name = "packets_count")
    private Integer packetsCount;

    @Column(name = "tablets_count")
    private Integer tabletsCount;

    // Getters and Setters

    public Integer getStockid() {
        return stockid;
    }

    public void setStockid(Integer stockid) {
        this.stockid = stockid;
    }

    public String getMedicineName() {
        return medicineName;
    }

    public void setMedicineName(String medicineName) {
        this.medicineName = medicineName;
    }

    public String getBatchNumber() {
        return batchNumber;
    }

    public void setBatchNumber(String batchNumber) {
        this.batchNumber = batchNumber;
    }

    public String getManufacturingDate() {
        return manufacturingDate;
    }

    public void setManufacturingDate(String manufacturingDate) {
        this.manufacturingDate = manufacturingDate;
    }

    public String getExpiryDate() {
        return expiryDate;
    }

    public void setExpiryDate(String expiryDate) {
        this.expiryDate = expiryDate;
    }

    public String getStockCount() {
        return stockCount;
    }

    public void setStockCount(String stockCount) {
        this.stockCount = stockCount;
    }

    public String getPrice() {
        return price;
    }

    public void setPrice(String price) {
        this.price = price;
    }

    public String getSupplier() {
        return supplier;
    }

    public void setSupplier(String supplier) {
        this.supplier = supplier;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getDiscount() {
        return discount;
    }

    public void setDiscount(String discount) {
        this.discount = discount;
    }

    public Integer getPacketsPerBox() {
        return packetsPerBox;
    }

    public void setPacketsPerBox(Integer packetsPerBox) {
        this.packetsPerBox = packetsPerBox;
    }

    public Integer getTabletsPerPacket() {
        return tabletsPerPacket;
    }

    public void setTabletsPerPacket(Integer tabletsPerPacket) {
        this.tabletsPerPacket = tabletsPerPacket;
    }

    public Integer getPacketsCount() {
        return packetsCount;
    }

    public void setPacketsCount(Integer packetsCount) {
        this.packetsCount = packetsCount;
    }

    public Integer getTabletsCount() {
        return tabletsCount;
    }

    public void setTabletsCount(Integer tabletsCount) {
        this.tabletsCount = tabletsCount;
    }
}



