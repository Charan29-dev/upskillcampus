package com.upskill.bank.model;

import jakarta.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnore;

@Entity
public class LinkedBankAccount {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String bankName;
    private String accountNumber;
    private double simulatedBalance;

    @ManyToOne
    @JoinColumn(name = "user_id")
    private AppUser appUser;

    public LinkedBankAccount() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getBankName() { return bankName; }
    public void setBankName(String bankName) { this.bankName = bankName; }
    public String getAccountNumber() { return accountNumber; }
    public void setAccountNumber(String accountNumber) { this.accountNumber = accountNumber; }
    public double getSimulatedBalance() { return simulatedBalance; }
    public void setSimulatedBalance(double simulatedBalance) { this.simulatedBalance = simulatedBalance; }
    
    @JsonIgnore
    public AppUser getAppUser() { return appUser; }
    public void setAppUser(AppUser appUser) { this.appUser = appUser; }
}
