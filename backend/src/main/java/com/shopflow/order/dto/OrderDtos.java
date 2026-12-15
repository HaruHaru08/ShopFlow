package com.shopflow.order.dto;

import java.math.BigDecimal;
import java.util.Map;

public class OrderDtos {

    // TODO F23: CheckoutRequest { addressId, paymentMethod, Map<Long,String> shopVouchers, String platformVoucherCode, String idempotencyKey }
    // TODO F23: CheckoutResponse { checkoutOrderId, shopOrders[] { code, shopName, total, paymentMethod, vietQrUrl? } }
    // TODO F25: ShopOrderView { code, status, items[], subtotal, shippingFee, discounts, total, history[] }
    // TODO F26: TransitionRequest { note? , trackingCode? }
    // TODO F28: CancelRequest { reason }
    // TODO F37: ReturnRequest { reason, items[] { orderItemId, quantity } }
}
