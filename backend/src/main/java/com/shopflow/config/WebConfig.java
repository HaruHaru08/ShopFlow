package com.shopflow.config;

import com.shopflow.common.annotation.Audited;
import com.shopflow.common.annotation.CurrentUser;
import com.shopflow.common.annotation.RateLimited;
import com.shopflow.common.annotation.ShopId;
import com.shopflow.common.util.SecurityUtils;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.format.FormatterRegistry;
import org.springframework.http.converter.json.Jackson2ObjectMapperBuilder;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;
import org.springframework.web.method.support.HandlerMethodArgumentResolver;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.util.List;
import java.util.TimeZone;

/**
 * Web MVC configuration:
 * - CORS
 * - Custom argument resolvers (@CurrentUser, @ShopId)
 * - Jackson configuration
 * - Date/Time formatting
 */
@Configuration
public class WebConfig implements WebMvcConfigurer {

    @Value("${CORS_ALLOWED_ORIGINS:http://localhost:5173}")
    private String allowedOrigins;

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        String[] origins = allowedOrigins.split(",");
        registry.addMapping("/api/**")
                .allowedOrigins(origins)
                .allowedMethods("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS")
                .allowedHeaders("*")
                .allowCredentials(true)
                .maxAge(3600);
    }

    @Override
    public void addArgumentResolvers(List<HandlerMethodArgumentResolver> resolvers) {
        // @CurrentUser resolver
        resolvers.add(new CurrentUserResolver());

        // @ShopId resolver
        resolvers.add(new ShopIdResolver());

        // @RateLimited resolver (if needed for method-level)
        // resolvers.add(new RateLimitedResolver());

        // @Audited resolver (if needed for method-level)
        // resolvers.add(new AuditedResolver());
    }

    @Override
    public void addFormatters(FormatterRegistry registry) {
        // Custom formatters if needed
        // registry.addFormatter(new LocalDateTimeFormatter());
    }

    /**
     * Configure Jackson globally
     */
    public void configureJackson(Jackson2ObjectMapperBuilder builder) {
        builder.timeZone(TimeZone.getTimeZone("UTC"))
                .defaultViewInclusion(true)
                .failOnEmptyBeans(false)
                .featuresToDisable(
                        com.fasterxml.jackson.databind.SerializationFeature.WRITE_DATES_AS_TIMESTAMPS
                );
    }

    // Inline argument resolvers to avoid separate files
    private static class CurrentUserResolver implements HandlerMethodArgumentResolver {
        @Override
        public boolean supportsParameter(org.springframework.core.MethodParameter parameter) {
            return parameter.hasParameterAnnotation(CurrentUser.class)
                    && parameter.getParameterType().equals(Long.class);
        }

        @Override
        public Object resolveArgument(org.springframework.core.MethodParameter parameter,
                                      org.springframework.web.method.support.ModelAndViewContainer mavContainer,
                                      org.springframework.web.context.request.NativeWebRequest webRequest,
                                      org.springframework.web.bind.support.WebDataBinderFactory binderFactory) {
            return SecurityUtils.getCurrentUserId();
        }
    }

    private static class ShopIdResolver implements HandlerMethodArgumentResolver {
        @Override
        public boolean supportsParameter(org.springframework.core.MethodParameter parameter) {
            return parameter.hasParameterAnnotation(ShopId.class)
                    && parameter.getParameterType().equals(Long.class);
        }

        @Override
        public Object resolveArgument(org.springframework.core.MethodParameter parameter,
                                      org.springframework.web.method.support.ModelAndViewContainer mavContainer,
                                      org.springframework.web.context.request.NativeWebRequest webRequest,
                                      org.springframework.web.bind.support.WebDataBinderFactory binderFactory) {
            // TODO F05: Implement when Shop entity is created
            throw new UnsupportedOperationException("TODO F05: Implement ShopId resolver");
        }
    }
}