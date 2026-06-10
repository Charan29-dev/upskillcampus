package com.upskill.bank.model;

import jakarta.persistence.*;

@Entity
public class Transaction {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String fromUpiId;
    private String toUpiId;
    private double amount;
    private String date;
    private String description;
    private String status;

    public Transaction() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getFromUpiId() { return fromUpiId; }
    public void setFromUpiId(String fromUpiId) { this.fromUpiId = fromUpiId; }
    public String getToUpiId() { return toUpiId; }
    public void setToUpiId(String toUpiId) { this.toUpiId = toUpiId; }
    public double getAmount() { return amount; }
    public void setAmount(double amount) { this.amount = amount; }
    public String getDate() { return date; }
    public void setDate(String date) { this.date = date; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
}
