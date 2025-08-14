package com.oraclebank.login.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

public class LoginDTO {
    private Long custid;
    private String username;
    
    @JsonProperty("password")
    private String password;

	public Long getCustid() {
		return custid;
	}

	public void setCustid(Long custid) {
		this.custid = custid;
	}

	public String getUsername() {
		return username;
	}

	public void setUsername(String username) {
		this.username = username;
	}

	public String getPassword() {
		return password;
	}

	public void setPassword(String password) {
		this.password = password;
	}
    
    
}
