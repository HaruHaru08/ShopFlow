package com.shopflow.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.License;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import io.swagger.v3.oas.models.servers.Server;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;

/**
 * OpenAPI 3.0 configuration for API documentation.
 * Generates Swagger UI at /swagger-ui.html
 */
@Configuration
public class OpenApiConfig {

    @Value("${springdoc.api-docs.path:/v3/api-docs}")
    private String apiDocsPath;

    @Value("${server.servlet.context-path:}")
    private String contextPath;

    @Bean
    public OpenAPI openAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("ShopFlow API")
                        .version("1.0.0")
                        .description("""
                                Multi-vendor E-commerce Marketplace API

                                ## Authentication
                                All protected endpoints require JWT Bearer token in Authorization header.

                                ## Roles
                                - **CUSTOMER**: Buyer
                                - **SELLER**: Shop owner
                                - **ADMIN**: Platform administrator

                                ## Idempotency
                                Checkout and payment webhook endpoints support idempotency keys.
                                Include `Idempotency-Key` header with unique value per request.

                                ## Rate Limiting
                                Public endpoints are rate limited. Check `X-RateLimit-*` headers.
                                """)
                        .license(new License()
                                .name("Proprietary")
                                .url("https://shopflow.example.com/license"))
                )
                .servers(List.of(
                        new Server().url("http://localhost:8080" + contextPath).description("Local Development"),
                        new Server().url("https://api.shopflow.example.com").description("Production")
                ))
                .addSecurityItem(new SecurityRequirement().addList("bearerAuth"))
                .components(new Components()
                        .addSecuritySchemes("bearerAuth", new SecurityScheme()
                                .type(SecurityScheme.Type.HTTP)
                                .scheme("bearer")
                                .bearerFormat("JWT")
                                .description("JWT Access Token (RS256)")
                        )
                        .addSecuritySchemes("refreshToken", new SecurityScheme()
                                .type(SecurityScheme.Type.HTTP)
                                .scheme("bearer")
                                .bearerFormat("JWT")
                                .description("JWT Refresh Token")
                        )
                );
    }
}