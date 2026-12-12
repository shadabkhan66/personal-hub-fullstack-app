package com.desideveloper.repo;

import com.desideveloper.entity.StarBazaar;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface BillRepository extends JpaRepository<StarBazaar, Long> {

}
