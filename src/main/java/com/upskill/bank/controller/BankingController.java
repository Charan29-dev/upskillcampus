package com.upskill.bank.controller;

import com.upskill.bank.model.AppUser;
import com.upskill.bank.model.LinkedBankAccount;
import com.upskill.bank.model.Transaction;
import com.upskill.bank.repository.AppUserRepository;
import com.upskill.bank.repository.LinkedBankAccountRepository;
import com.upskill.bank.repository.TransactionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

@RestController
@RequestMapping("/api")
public class BankingController {

    @Autowired
    private AppUserRepository userRepo;

    @Autowired
    private LinkedBankAccountRepository bankRepo;

    @Autowired
    private TransactionRepository txRepo;

    private String getNow() {
        return LocalDateTime.now().format(DateTimeFormatter.ofPattern("dd-MM-yyyy HH:mm:ss"));
    }

    @PostMapping("/auth/register")
    public ResponseEntity<?> register(@RequestBody AppUser user) {
        if (userRepo.findByPhone(user.getPhone()).isPresent()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Phone number already registered"));
        }
        user.setUpiId(user.getPhone() + "@payvault");
        userRepo.save(user);
        return ResponseEntity.ok(user);
    }

    @PostMapping("/auth/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> creds) {
        String phoneOrUpi = creds.get("identifier");
        String pin = creds.get("pin");

        Optional<AppUser> opt = userRepo.findByPhone(phoneOrUpi);
        if (opt.isEmpty()) {
            opt = userRepo.findByUpiId(phoneOrUpi);
        }

        if (opt.isPresent() && opt.get().getPin().equals(pin)) {
            return ResponseEntity.ok(Map.of("user", opt.get()));
        }
        return ResponseEntity.status(401).body(Map.of("error", "Invalid credentials"));
    }

    @PostMapping("/banks/link")
    public ResponseEntity<?> linkBank(@RequestBody Map<String, Object> payload) {
        Long userId = Long.parseLong(payload.get("userId").toString());
        String bankName = (String) payload.get("bankName");
        String accNo = (String) payload.get("accountNumber");
        
        Optional<AppUser> optUser = userRepo.findById(userId);
        if (optUser.isEmpty()) return ResponseEntity.badRequest().body(Map.of("error", "User not found"));

        LinkedBankAccount bank = new LinkedBankAccount();
        bank.setBankName(bankName);
        bank.setAccountNumber(accNo);
        bank.setSimulatedBalance(50000.0); // Dummy balance for testing
        bank.setAppUser(optUser.get());
        
        bankRepo.save(bank);
        return ResponseEntity.ok(bank);
    }

    @GetMapping("/user/{id}")
    public ResponseEntity<?> getUserDashboard(@PathVariable Long id) {
        Optional<AppUser> opt = userRepo.findById(id);
        if (opt.isEmpty()) return ResponseEntity.notFound().build();
        
        AppUser user = opt.get();
        List<LinkedBankAccount> banks = bankRepo.findByAppUser_Id(user.getId());
        List<Transaction> txs = txRepo.findByFromUpiIdOrToUpiIdOrderByDateDesc(user.getUpiId(), user.getUpiId());
        
        Map<String, Object> resp = new HashMap<>();
        resp.put("user", user);
        resp.put("banks", banks);
        resp.put("transactions", txs);
        return ResponseEntity.ok(resp);
    }

    @PostMapping("/transactions/pay")
    public ResponseEntity<?> pay(@RequestBody Map<String, Object> payload) {
        String fromUpi = (String) payload.get("fromUpiId");
        String toUpi = (String) payload.get("toUpiId");
        double amount = Double.parseDouble(payload.get("amount").toString());
        String note = (String) payload.get("note");
        Long bankId = Long.parseLong(payload.get("bankId").toString());

        Optional<AppUser> optFrom = userRepo.findByUpiId(fromUpi);
        Optional<AppUser> optTo = userRepo.findByUpiId(toUpi);
        Optional<LinkedBankAccount> optBank = bankRepo.findById(bankId);

        if (optFrom.isEmpty() || optTo.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Invalid Receiver UPI ID"));
        }
        if (optBank.isEmpty() || !optBank.get().getAppUser().getId().equals(optFrom.get().getId())) {
            return ResponseEntity.badRequest().body(Map.of("error", "Invalid Bank Account selected"));
        }

        LinkedBankAccount bank = optBank.get();
        if (bank.getSimulatedBalance() < amount) {
            return ResponseEntity.badRequest().body(Map.of("error", "Insufficient balance in " + bank.getBankName()));
        }

        bank.setSimulatedBalance(bank.getSimulatedBalance() - amount);
        bankRepo.save(bank);
        
        Transaction tx = new Transaction();
        tx.setFromUpiId(fromUpi);
        tx.setToUpiId(toUpi);
        tx.setAmount(amount);
        tx.setDescription(note);
        tx.setDate(getNow());
        tx.setStatus("SUCCESS");
        txRepo.save(tx);

        return ResponseEntity.ok(Map.of("success", true, "message", "Payment Successful"));
    }
}
