# Backend Troubleshooting Guide - Bank Account Integration

## Issue: "Cannot Find Symbol" Errors

### Possible Causes and Solutions

### 1. Stale Build Cache
**Symptom:** IDE shows "cannot find symbol" but diagnostics show no errors

**Solution:**
```bash
cd poultrypro360
mvn clean
mvn compile
```

Or run the provided script:
```bash
rebuild-backend.bat
```

### 2. IDE Not Recognizing New Files
**Symptom:** New BankAccount files created but IDE doesn't see them

**Solution:**
- In IntelliJ IDEA: File → Invalidate Caches → Invalidate and Restart
- In Eclipse: Project → Clean → Clean All Projects
- In VS Code: Reload Window (Ctrl+Shift+P → "Reload Window")

### 3. Maven Dependencies Not Downloaded
**Symptom:** Lombok or JPA annotations not recognized

**Solution:**
```bash
cd poultrypro360
mvn dependency:resolve
mvn clean install
```

### 4. Package Structure Issues
**Symptom:** Classes in same package can't see each other

**Verification:**
All BankAccount-related files should be in correct packages:
- Entity: `com.application.poultrypro360.entities.BankAccount`
- DTO: `com.application.poultrypro360.dto.BankAccountDTO`
- Repository: `com.application.poultrypro360.repositories.BankAccountRepository`
- Service: `com.application.poultrypro360.services.BankAccountService`
- ServiceImpl: `com.application.poultrypro360.services.impl.BankAccountServiceImpl`
- Controller: `com.application.poultrypro360.controllers.BankAccountController`
- Mapper: `com.application.poultrypro360.mappers.BankAccountMapper`

### 5. Lombok Not Working
**Symptom:** Getters/Setters not generated, @Data annotation errors

**Solution:**
1. Verify Lombok is in pom.xml:
```xml
<dependency>
    <groupId>org.projectlombok</groupId>
    <artifactId>lombok</artifactId>
    <optional>true</optional>
</dependency>
```

2. Install Lombok plugin in IDE:
   - IntelliJ: Settings → Plugins → Search "Lombok" → Install
   - Eclipse: Download lombok.jar and run it
   - VS Code: Install "Lombok Annotations Support"

3. Enable annotation processing:
   - IntelliJ: Settings → Build → Compiler → Annotation Processors → Enable
   - Eclipse: Project Properties → Java Compiler → Annotation Processing → Enable

### 6. MapStruct Not Generating Implementations
**Symptom:** BankAccountMapper implementation not found

**Solution:**
```bash
cd poultrypro360
mvn clean compile
```

Check if mapper implementation was generated in:
`target/generated-sources/annotations/com/application/poultrypro360/mappers/BankAccountMapperImpl.java`

## Verification Steps

### Step 1: Verify All Files Exist
Run this command to list all BankAccount files:
```bash
dir /s /b poultrypro360\src\main\java\*BankAccount*
```

Expected output:
- BankAccount.java (entity)
- BankAccountDTO.java
- BankAccountRepository.java
- BankAccountService.java
- BankAccountServiceImpl.java
- BankAccountController.java
- BankAccountMapper.java

### Step 2: Check Compilation
```bash
cd poultrypro360
mvn clean compile
```

Look for:
- ✅ `BUILD SUCCESS`
- ❌ `BUILD FAILURE` - Read error messages

### Step 3: Verify Database Schema
If using H2 or MySQL, check if tables are created:
```sql
SHOW TABLES LIKE 'bank_accounts';
DESCRIBE bank_accounts;
```

Expected columns:
- id (BIGINT, PRIMARY KEY)
- account_name (VARCHAR)
- account_number (VARCHAR)
- bank_name (VARCHAR)
- ifsc_code (VARCHAR)
- account_type (VARCHAR)
- is_active (BOOLEAN)
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)

### Step 4: Test Endpoints
Start the application:
```bash
cd poultrypro360
mvn spring-boot:run
```

Test with curl or Postman:
```bash
# Get all bank accounts
curl -X GET http://localhost:8080/api/bank-accounts \
  -H "Authorization: Bearer YOUR_TOKEN"

# Create bank account
curl -X POST http://localhost:8080/api/bank-accounts \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "accountName": "Business Account",
    "accountNumber": "1234567890",
    "bankName": "HDFC Bank",
    "ifscCode": "HDFC0001234",
    "accountType": "CURRENT"
  }'
```

## Common Error Messages and Fixes

### Error: "package com.application.poultrypro360.entities does not exist"
**Fix:** Ensure BankAccount.java is in the correct package and has proper package declaration

### Error: "cannot find symbol: class BankAccount"
**Fix:** 
1. Check if BankAccount.java exists
2. Verify package name matches
3. Run `mvn clean compile`
4. Restart IDE

### Error: "cannot find symbol: method getBankAccount()"
**Fix:**
1. Verify Lombok @Data or @Getter annotation on BankAccount
2. Enable annotation processing in IDE
3. Rebuild project

### Error: "Table 'bank_accounts' doesn't exist"
**Fix:**
1. Check application.properties:
```properties
spring.jpa.hibernate.ddl-auto=update
```
2. Or create table manually:
```sql
CREATE TABLE bank_accounts (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    account_name VARCHAR(255) NOT NULL,
    account_number VARCHAR(255) NOT NULL,
    bank_name VARCHAR(255) NOT NULL,
    ifsc_code VARCHAR(255),
    account_type VARCHAR(50),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP,
    updated_at TIMESTAMP
);
```

## Quick Fix Commands

### Full Clean Rebuild
```bash
cd poultrypro360
mvn clean install -DskipTests
```

### Force Update Dependencies
```bash
cd poultrypro360
mvn clean install -U
```

### Generate Sources Only
```bash
cd poultrypro360
mvn generate-sources
```

### Skip Tests and Build
```bash
cd poultrypro360
mvn clean package -DskipTests
```

## Still Having Issues?

### Check Diagnostics
All these files should show "No diagnostics found":
- BankAccount.java
- BankAccountDTO.java
- BankAccountRepository.java
- BankAccountService.java
- BankAccountServiceImpl.java
- BankAccountController.java
- BankAccountMapper.java
- VendorPayment.java (updated)
- CustomerPayment.java (updated)
- VendorPaymentServiceImpl.java (updated)
- CustomerServiceImpl.java (updated)

### Verify File Contents
Each file should have:
1. Correct package declaration
2. All necessary imports
3. Proper annotations (@Entity, @Service, @RestController, etc.)
4. No syntax errors (missing semicolons, braces, etc.)

### Last Resort
If nothing works:
1. Delete `target` folder
2. Restart IDE
3. Run `mvn clean install`
4. If still failing, check Maven console output for specific error line numbers
