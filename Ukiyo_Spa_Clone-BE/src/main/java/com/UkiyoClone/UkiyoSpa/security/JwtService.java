package com.UkiyoClone.UkiyoSpa.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;

import java.security.Key;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;
import java.util.function.Function;

@Service
public class JwtService {
    @Value("${security.jwt.secret-key}")
    private String secretKey;
    @Value("${security.jwt.expiration-time}")
    private long jwtExpiration;

    // ==========================================
    // CÁC HÀM DÙNG ĐỂ TẠO TOKEN
    // ==========================================
    public String generateToken(UserDetails userDetails) {
        return generateToken(new HashMap<>(), userDetails);
    }

    public String generateToken(Map<String, Object> extraClaims, UserDetails userDetails) {
        return Jwts.builder()
                .setClaims(extraClaims) // Thông tin thêm (nếu có)
                .setSubject(userDetails.getUsername()) // Chủ thẻ (Email của User)
                .setIssuedAt(new Date(System.currentTimeMillis())) // Ngày giờ phát thẻ
                .setExpiration(new Date(System.currentTimeMillis() + jwtExpiration)) // Ngày giờ hết hạn
                .signWith(getSignInKey(), SignatureAlgorithm.HS256) // Đóng dấu bằng Secret Key và thuật toán HS256
                .compact(); // Nén lại thành 1 chuỗi String (Header.Payload.Signature)
    }

    // ==========================================
    // CÁC HÀM DÙNG ĐỂ ĐỌC VÀ KIỂM TRA TOKEN
    // ==========================================

    // Trích xuất Email (Username) từ Token
    public String extractUsername(String token) {
        return extractClaim(token, Claims::getSubject);
    }

    // Kiểm tra xem Token này có hợp lệ với User đang xét hay không
    public boolean isTokenValid(String token, UserDetails userDetails) {
        final String username = extractUsername(token);
        // Hợp lệ nếu: Tên trong token khớp với tên User VÀ Token chưa hết hạn
        return (username.equals(userDetails.getUsername())) && !isTokenExpired(token);
    }

    private boolean isTokenExpired(String token) {
        return extractExpiration(token).before(new Date());
    }

    private Date extractExpiration(String token) {
        return extractClaim(token, Claims::getExpiration);
    }

    // ==========================================
    // CÁC HÀM PHỤ TRỢ XỬ LÝ LÕI JWT
    // ==========================================

    public <T> T extractClaim(String token, Function<Claims, T> claimsResolver) {
        final Claims claims = extractAllClaims(token);
        return claimsResolver.apply(claims);
    }

    private Claims extractAllClaims(String token) {
        return Jwts.parserBuilder()
                .setSigningKey(getSignInKey()) // Đưa con dấu vào để giải mã
                .build()
                .parseClaimsJws(token)
                .getBody();
    }

    private Key getSignInKey() {
        byte[] keyBytes = Decoders.BASE64.decode(secretKey);
        return Keys.hmacShaKeyFor(keyBytes);
    }
}
