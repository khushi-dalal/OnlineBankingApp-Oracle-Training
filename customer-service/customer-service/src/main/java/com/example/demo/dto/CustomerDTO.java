package com.example.demo.dto;

import java.util.Date;

public class CustomerDTO {

    private int custid;
    private String name;
    private String email;
    private Date dob;
    private String aadharNumber;
    private String address;
    private String accountStatus;
    private String pan;

    private String loginPassword; // ✅ Add this field for password sent from frontend

    // Getters and Setters
    public int getCustid() { return custid; }
    public void setCustid(int custid) { this.custid = custid; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public Date getDob() { return dob; }
    public void setDob(Date dob) { this.dob = dob; }

    public String getAadharNumber() { return aadharNumber; }
    public void setAadharNumber(String aadharNumber) { this.aadharNumber = aadharNumber; }

    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }

    public String getAccountStatus() { return accountStatus; }
    public void setAccountStatus(String accountStatus) { this.accountStatus = accountStatus; }

    public String getPan() { return pan; }
    public void setPan(String pan) { this.pan = pan; }

    public String getLoginPassword() { return loginPassword; }
    public void setLoginPassword(String loginPassword) { this.loginPassword = loginPassword; }
}
