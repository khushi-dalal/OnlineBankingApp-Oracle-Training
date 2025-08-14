package com.example.demo.service;

import java.util.List;
import com.example.demo.entity.PayeeInfo;

public interface PayeeInfoService {
    PayeeInfo savePayee(PayeeInfo payee);
    PayeeInfo getPayeeById(int payeeId);
    List<PayeeInfo> getAllPayees();
   
    void deletePayeeById(int payeeId);
    void updatePayeeName(int payeeId, String name);
    void updatePayeeBankDetails(int payeeId, String bank, String ifsc, String accno);
	List<PayeeInfo> getPayeesByCustomerId(int custid);
}

