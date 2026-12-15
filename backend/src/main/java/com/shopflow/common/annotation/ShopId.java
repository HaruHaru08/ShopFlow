package com.shopflow.common.annotation;

import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;
import org.springframework.core.MethodParameter;
import org.springframework.web.bind.support.WebDataBinderFactory;
import org.springframework.web.context.request.NativeWebRequest;
import org.springframework.web.method.support.HandlerMethodArgumentResolver;
import org.springframework.web.method.support.ModelAndViewContainer;
import org.springframework.stereotype.Component;
import lombok.RequiredArgsConstructor;
import com.shopflow.common.util.SecurityUtils;

/**
 * Annotation to inject current user's shop ID into controller method parameters.
 * Used for data isolation (F04) - ensures seller can only access their own shop's data.
 * Usage: @ShopId Long shopId
 */
@Target(ElementType.PARAMETER)
@Retention(RetentionPolicy.RUNTIME)
public @interface ShopId {
}

@Component
@RequiredArgsConstructor
class ShopIdArgumentResolver implements HandlerMethodArgumentResolver {

    @Override
    public boolean supportsParameter(MethodParameter parameter) {
        return parameter.hasParameterAnnotation(ShopId.class)
                && parameter.getParameterType().equals(Long.class);
    }

    @Override
    public Object resolveArgument(MethodParameter parameter, ModelAndViewContainer mavContainer,
                                  NativeWebRequest webRequest, WebDataBinderFactory binderFactory) {
        // TODO F05: Implement when Shop entity is created
        // Should return SecurityUtils.getCurrentShopId()
        throw new UnsupportedOperationException("TODO F05: Implement ShopId resolver");
    }
}