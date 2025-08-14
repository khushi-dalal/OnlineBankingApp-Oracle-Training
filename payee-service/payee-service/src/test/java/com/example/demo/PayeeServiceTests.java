package com.example.demo;

import com.example.demo.entity.PayeeInfo;
import com.example.demo.repository.PayeeInfoRepository;
import com.example.demo.service.NotFoundException;
import com.example.demo.service.PayeeInfoService;

import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import java.util.List;
import java.util.Optional;

@SpringBootTest(classes = PayeeServiceApplication.class)
@TestMethodOrder(MethodOrderer.OrderAnnotation.class)
class PayeeServiceTests {

    @Autowired
    PayeeInfoRepository payeeRepository;

    @Autowired
    PayeeInfoService payeeService;

    static int existingPayeeId = 1; // Assuming 'Faizan Ali' was assigned payeeid = 1

    // ---------------------------
    // REPOSITORY LAYER TESTS
    // ---------------------------

    @Test
    @Order(1)
    void repoInsertTest() {
        PayeeInfo payee = new PayeeInfo();
        payee.setName("Repo Test");
        payee.setBank("TestBank");
        payee.setIfsc("TEST0001");
        payee.setAccno("9998887770");
//        payee.setCustomer(null); // Optional if custid FK is nullable
        PayeeInfo saved = payeeRepository.save(payee);
        Assertions.assertNotNull(saved.getPayeeid());
        existingPayeeId = saved.getPayeeid(); // Save for next tests
    }

    @Test
    @Order(2)
    void repoUpdateTest() {
        Optional<PayeeInfo> payeeOpt = payeeRepository.findById(2);
        Assertions.assertTrue(payeeOpt.isPresent(), "Payee should exist for update");

        PayeeInfo payee = payeeOpt.get();
        payee.setName("Jane Doe Updated");
        payee.setBank("SBI");
        payee.setIfsc("SBIN0005678");
        payee.setAccno("9876543210");

        payeeRepository.save(payee); // Save updated version

        Optional<PayeeInfo> updatedOpt = payeeRepository.findById(2);
        Assertions.assertTrue(updatedOpt.isPresent(), "Updated payee should exist");

        PayeeInfo updated = updatedOpt.get();
        Assertions.assertEquals("Jane Doe Updated", updated.getName(), "Name should be updated");
    }

    @Test
    @Order(3)
    void repoSelectByIdTest() {
        Optional<PayeeInfo> payeeOpt = payeeRepository.findById(2);
        Assertions.assertTrue(payeeOpt.isPresent(), "Payee should exist");
    }

    @Test
    @Order(4)
    void repoSelectAllTest() {
        List<PayeeInfo> payees = payeeRepository.findAll();
        Assertions.assertFalse(payees.isEmpty(), "There should be at least one payee");
    }

    @Test
    @Order(5)
    void repoDeleteTest() {
        Assertions.assertDoesNotThrow(() -> payeeRepository.deleteById(existingPayeeId));
        Assertions.assertFalse(payeeRepository.findById(existingPayeeId).isPresent());
    }

    // ---------------------------
    // SERVICE LAYER TESTS
    // ---------------------------

    @Test
    @Order(6)
    void serviceInsertTest() {
        PayeeInfo payee = new PayeeInfo();
        payee.setCustid(1); // ✅ Add this line with a valid/dummy customer ID
        payee.setName("Service Test");
        payee.setBank("ICICI");
        payee.setIfsc("ICIC0000999");
        payee.setAccno("111122223333");

        PayeeInfo saved = payeeService.savePayee(payee);
        Assertions.assertNotNull(saved.getPayeeid());
        existingPayeeId = saved.getPayeeid(); // update static for later tests
    }


    @Test
    @Order(7)
    void serviceUpdateTest() {
        payeeService.updatePayeeName(2, "Updated Via Service");
        PayeeInfo updated = payeeService.getPayeeById(2);
        Assertions.assertEquals("Updated Via Service", updated.getName());
    }

    @Test
    @Order(8)
    void serviceSelectTest() {
        try {
            PayeeInfo payee = payeeService.getPayeeById(2);
            Assertions.assertNotNull(payee);
        } catch (NotFoundException e) {
            Assertions.fail("Select failed: " + e.getMessage());
        }
    }

    @Test
    @Order(9)
    void serviceSelectAllTest() {
        List<PayeeInfo> payeeList = payeeService.getAllPayees();
        Assertions.assertNotNull(payeeList);
        Assertions.assertTrue(payeeList.size() >= 1);
    }

    @Test
    @Order(10)
    void serviceDeleteTest() {
        try {
            payeeService.deletePayeeById(existingPayeeId);
            Assertions.assertThrows(NotFoundException.class, () -> {
                payeeService.getPayeeById(existingPayeeId);
            });
        } catch (NotFoundException e) {
            Assertions.fail("Delete failed unexpectedly: " + e.getMessage());
        }
    }
}
