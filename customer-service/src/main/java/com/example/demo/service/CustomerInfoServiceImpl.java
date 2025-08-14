package com.example.demo.service;

import com.example.demo.dto.CustomerDTO;
import com.example.demo.entity.CustomerInfo;
import com.example.demo.repository.CustomerInfoRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.Date;
import java.util.List;

@Service
public class CustomerInfoServiceImpl implements CustomerInfoService {

    @Autowired
    private CustomerInfoRepository repository;

    @Override
    public CustomerInfo saveCustomerInfo(CustomerInfo customerInfo) {
        return repository.save(customerInfo);
    }

    @Override
    public CustomerInfo getCustomerById(int custid) {
        return repository.findById(custid)
                .orElseThrow(() -> new RuntimeException("Customer not found"));
    }

    @Override
    public CustomerInfo getCustomerByEmail(String email) {
        return repository.findByEmail(email);
    }

    @Override
    public CustomerInfo getCustomerByPan(String pan) {
        return repository.findByPan(pan);
    }

    @Override
    public CustomerInfo getCustomerByAadharNumber(String aadharNumber) {
        return repository.findByAadharNumber(aadharNumber);
    }

    @Override
    public List<CustomerInfo> getAllCustomers() {
        return repository.findAll();
    }

    @Override
    public void deleteCustomerById(int custid) {
        repository.deleteById(custid);
    }

    @Override
    public void updateEmail(int custid, String newEmail) {
        CustomerInfo c = getCustomerById(custid);
        c.setEmail(newEmail);
        repository.save(c);
    }

    @Override
    public void updateAddress(int custid, String newAddress) {
        CustomerInfo c = getCustomerById(custid);
        c.setAddress(newAddress);
        repository.save(c);
    }

    @Override
    public void updateAccountStatus(int custid, String newStatus) {
        CustomerInfo c = getCustomerById(custid);
        c.setAccountStatus(newStatus);
        repository.save(c);
    }

    @Override
    public List<CustomerInfo> getCustomersByAccountStatus(String status) {
        return repository.findByAccountStatusIgnoreCase(status);
    }

    @Override
    public List<CustomerInfo> getCustomersByDob(Date dob) {
        return repository.findByDob(dob);
    }

    @Override
    public CustomerInfo updateProfile(int id, CustomerDTO dto) {
        CustomerInfo customer = getCustomerById(id);
        customer.setName(dto.getName());
        customer.setEmail(dto.getEmail());
        customer.setDob(dto.getDob());
        customer.setAadharNumber(dto.getAadharNumber());
        customer.setAddress(dto.getAddress());
        customer.setAccountStatus(dto.getAccountStatus());
        customer.setPan(dto.getPan());
        return repository.save(customer);
    }

    @Override
    public CustomerInfo saveCustomerInfoFromDTO(CustomerDTO dto) {
        CustomerInfo customer = new CustomerInfo();
        customer.setName(dto.getName());
        customer.setEmail(dto.getEmail());
        customer.setDob(dto.getDob());
        customer.setPan(dto.getPan());
        customer.setAadharNumber(dto.getAadharNumber());
        customer.setAddress(dto.getAddress());
        customer.setAccountStatus("ACTIVE"); // default value
        return repository.save(customer);
    }

    @Override
    public CustomerDTO saveNewCustomer(CustomerDTO dto) {
        CustomerInfo saved = saveCustomerInfoFromDTO(dto);
        CustomerDTO result = new CustomerDTO();
        result.setCustid(saved.getCustid());
        result.setName(saved.getName());
        result.setEmail(saved.getEmail());
        return result;
    }
}
