import { describe, expect, it } from 'vitest';
import baseProduct from '../../fields/base-product-on-equipment-price.field';
import pricesOnBase from '../../fields/equipment-prices-on-base-product.field';
import pricesOnOption from '../../fields/equipment-prices-on-option-product.field';
import optionProduct from '../../fields/option-product-on-equipment-price.field';
import allEquipmentPrices from '../../views/all-equipment-prices.view';
import equipmentPrice from '../equipment-price.object';

describe('equipment price', () => {
  it('should be a valid object with a valid view', () => {
    for (const definition of [
      equipmentPrice,
      allEquipmentPrices,
      baseProduct,
      optionProduct,
      pricesOnBase,
      pricesOnOption,
    ]) {
      expect(definition.errors).toEqual([]);
    }
  });

  it('should offer an option unless it is switched off', () => {
    expect(equipmentPrice.config.fields).toContainEqual(
      expect.objectContaining({ name: 'isAvailable', defaultValue: true }),
    );
  });

  it.each([
    [baseProduct, pricesOnBase],
    [optionProduct, pricesOnOption],
  ])('should point both sides of a relation at each other', (one, many) => {
    expect(one.config).toMatchObject({
      relationTargetFieldMetadataUniversalIdentifier:
        many.config.universalIdentifier,
    });
    expect(many.config).toMatchObject({
      relationTargetFieldMetadataUniversalIdentifier:
        one.config.universalIdentifier,
    });
  });
});
