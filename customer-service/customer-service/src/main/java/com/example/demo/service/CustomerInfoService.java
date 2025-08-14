package com.example.demo.service;

import com.example.demo.dto.CustomerDTO;
import com.example.demo.entity.CustomerInfo;
import java.util.Date;
import java.util.List;

public interface CustomerInfoService {
    CustomerInfo saveCustomerInfo(CustomerInfo customerInfo);
  
    CustomerInfo getCustomerByEmail(String email);
    CustomerInfo getCustomerByPan(String pan);
    CustomerInfo getCustomerByAadharNumber(String aadharNumber);
    List<CustomerInfo> getAllCustomers();
    void deleteCustomerById(int custid);
    void updateEmail(int custid, String newEmail);
    void updateAddress(int custid, String newAddress);
    void updateAccountStatus(int custid, String newStatus);
    List<CustomerInfo> getCustomersByAccountStatus(String status);
    List<CustomerInfo> getCustomersByDob(Date dob);
	CustomerInfo getCustomerById(int custid);

	CustomerInfo updateProfile(int id, CustomerDTO dto);


	CustomerInfo saveCustomerInfoFromDTO(CustomerDTO dto);

	CustomerDTO saveNewCustomer(CustomerDTO dto);



}