package com.infosys.frtp.exception.product;

import com.infosys.frtp.exception.base.BusinessException;

public class ProductNotFoundException extends BusinessException {

    public ProductNotFoundException(Long id){
        super("No product found with this id:"+id);
    }
}
