<?php

class AcademicData {


    public static function getAcademicStructure() {
        return CatalogService::getFullStructure();
    }
}