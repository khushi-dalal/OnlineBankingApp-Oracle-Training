package com.example.demo.service;

import com.example.demo.client.CustomerClient;
import com.example.demo.dto.CustomerDTO;
import com.example.demo.entity.PayeeInfo;
import com.example.demo.repository.PayeeInfoRepository;
import feign.FeignException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class PayeeInfoServiceImpl implements PayeeInfoService {

    @Autowired
    private PayeeInfoRepository payeeRepository;

    @Autowired
    private CustomerClient customerClient;

    @Override
    public PayeeInfo savePayee(PayeeInfo payee) {
        int custid = payee.getCustid();

        if (custid == 0) {
            throw new RuntimeException("Customer ID is required.");
        }

        try {
            CustomerDTO customer = customerClient.getCustomerById( custid);
            if (customer == null) {
                throw new RuntimeException("Customer does not exist");
            }
        } catch (FeignException.NotFound e) {
            throw new RuntimeException("Customer not found with ID: " + custid);
        } catch (Exception e) {
            throw new RuntimeException("Unexpected error: " + e.getMessage());
        }

        return payeeRepository.save(payee);
    }

    @Override
    public PayeeInfo getPayeeById(int payeeId) {
        return payeeRepository.findById(payeeId)
                .orElseThrow(() -> new RuntimeException("Payee with ID " + payeeId + " not found."));
    }

    @Override
    public List<PayeeInfo> getAllPayees() {
        return payeeRepository.findAll();
    }

    @Override
    public List<PayeeInfo> getPayeesByCustomerId(int custid) {
        return payeeRepository.findByCustid(custid);
    }

    @Override
    public void deletePayeeById(int payeeId) {
        if (!payeeRepository.existsById(payeeId)) {
            throw new RuntimeException("Payee with ID " + payeeId + " does not exist.");
        }
        payeeRepository.deleteById(payeeId);
    }

    @Override
    public void updatePayeeName(int payeeId, String newName) {
        PayeeInfo payee = getPayeeById(payeeId);
        payee.setName(newName);
        payeeRepository.save(payee);
    }

    @Override
    public void updatePayeeBankDetails(int payeeId, String newBank, String newIfsc, String newAccno) {
        PayeeInfo payee = getPayeeById(payeeId);
        payee.setBank(newBank);
        payee.setIfsc(newIfsc);
        payee.setAccno(newAccno);
        payeeRepository.save(payee);
    }
}
