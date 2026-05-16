package com.infosys.frtp.exception.listing;

import com.infosys.frtp.exception.base.BusinessException;

public class ListingNotFoundException extends BusinessException {

    public ListingNotFoundException(Long id){
        super("Listing not found with this id:"+ id);
    }
}
