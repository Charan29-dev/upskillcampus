# PayVault - Payment Aggregator

A modern Google Pay style payment aggregator application built with Spring Boot and Vanilla web technologies.

## Features
- **User Profiles**: Secure registration and login with Phone Number and PIN.
- **UPI IDs**: Auto-generated UPI IDs for all users.
- **Bank Linking**: Link external bank accounts (simulated integration).
- **P2P Payments**: Instant peer-to-to-peer money transfers using UPI IDs.
- **Live QR Codes**: Dynamic UPI QR code generation on the dashboard for receiving payments.

## Tech Stack
- **Backend**: Java, Spring Boot, Spring Data JPA, H2 Database (In-Memory)
- **Frontend**: Vanilla HTML5, CSS3 (Outfit Font, Glassmorphism UI), Vanilla JavaScript (Fetch API)

## How to Run Locally
1. Clone this repository.
2. Run the application using the Maven Wrapper from your terminal:
   ```bash
   # Windows
   .\mvnw.cmd spring-boot:run

   # Mac/Linux
   ./mvnw spring-boot:run
   ```
3. Open your browser and navigate to `http://localhost:8080/register.html` to create your first profile.
