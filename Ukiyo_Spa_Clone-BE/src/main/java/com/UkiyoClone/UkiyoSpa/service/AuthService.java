package com.UkiyoClone.UkiyoSpa.service;

import com.UkiyoClone.UkiyoSpa.dto.request.LoginRequest;
import com.UkiyoClone.UkiyoSpa.dto.request.RegisterRequest;
import com.UkiyoClone.UkiyoSpa.dto.response.AuthResponse;

public interface AuthService {
    AuthResponse register(RegisterRequest request);
    AuthResponse login(LoginRequest request);
}