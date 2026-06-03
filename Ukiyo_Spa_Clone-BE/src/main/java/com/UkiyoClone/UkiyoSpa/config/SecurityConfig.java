package com.UkiyoClone.UkiyoSpa.config;

import org.springframework.security.config.Customizer;
import com.UkiyoClone.UkiyoSpa.security.CustomUserDetailsService;
import com.UkiyoClone.UkiyoSpa.security.JwtAuthenticationFilter;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@EnableWebSecurity // Bật tính năng bảo mật của Spring
@EnableMethodSecurity
@RequiredArgsConstructor
public class SecurityConfig {
    private final JwtAuthenticationFilter jwtAuthFilter;
    private final CustomUserDetailsService userDetailsService;

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                .csrf(csrf -> csrf.disable()) // Tắt CSRF vì chúng ta dùng JWT (không dùng Cookie)
                .cors(Customizer.withDefaults())
                .authorizeHttpRequests(auth -> auth
                        // NHỮNG API ĐƯỢC VÀO TỰ DO
                        .requestMatchers("/api/v1/auth/**").permitAll() // Đăng nhập, đăng ký
                        .requestMatchers("/api/v1/categories/**").permitAll() // Khách vãng lai được xem danh mục
                        .requestMatchers("/api/v1/services/**").permitAll() // Khách vãng lai được xem dịch vụ
                        .requestMatchers("/api/v1/public/**").permitAll()
                        .requestMatchers("/api/v1/ai/**").permitAll()
                        .requestMatchers("/api/v1/customer/**").hasRole("CUSTOMER")
                        // CÁC API CÒN LẠI: BẮT BUỘC PHẢI ĐĂNG NHẬP
                        .anyRequest().authenticated()
                )
                // Không lưu trạng thái phiên làm việc (Stateless) vì mỗi request đều tự mang theo JWT
                .sessionManagement(sess -> sess.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authenticationProvider(authenticationProvider())
                // Xếp JwtFilter đứng TRƯỚC lớp bảo vệ mặc định của Spring
                .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    // CÔNG CỤ MÃ HÓA MẬT KHẨU
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    // NGƯỜI QUẢN LÝ XÁC THỰ: Nhận UserDetailsService và PasswordEncoder để soi pass
    @Bean
    public AuthenticationProvider authenticationProvider() {
        DaoAuthenticationProvider authProvider = new DaoAuthenticationProvider();
        authProvider.setUserDetailsService(userDetailsService);
        authProvider.setPasswordEncoder(passwordEncoder());
        return authProvider;
    }

    // QUẢN LÝ ĐĂNG NHẬP
    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }
}
