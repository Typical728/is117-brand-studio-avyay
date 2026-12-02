// Shared product data for Version A and Version B.
// Prices are fictional demo prices stored as integer cents.
// Product facts are limited to name and color: fabric, fit, and care
// details have not been supplied, so the store does not claim any.

export const CURRENCY = "USD";
export const SIZES = Object.freeze(["S", "M", "L", "XL"]);
export const MAX_QUANTITY_PER_LINE = 10;

const DESCRIPTION =
  "Plain short-sleeved T-shirt. Illustration only; fabric, fit, and care details are not provided in this demo.";

export const PRODUCTS = Object.freeze(
  [
    {
      id: "white-tee",
      name: "White T-shirt",
      color: "White",
      priceCents: 2800,
      image: "white-tee.svg",
      alt: "Illustration of a plain white short-sleeved T-shirt",
    },
    {
      id: "black-tee",
      name: "Black T-shirt",
      color: "Black",
      priceCents: 2800,
      image: "black-tee.svg",
      alt: "Illustration of a plain black short-sleeved T-shirt",
    },
    {
      id: "gray-tee",
      name: "Gray T-shirt",
      color: "Gray",
      priceCents: 2499,
      image: "gray-tee.svg",
      alt: "Illustration of a plain gray short-sleeved T-shirt",
    },
    {
      id: "navy-tee",
      name: "Navy T-shirt",
      color: "Navy",
      priceCents: 3150,
      image: "navy-tee.svg",
      alt: "Illustration of a plain navy short-sleeved T-shirt",
    },
  ].map((product) => Object.freeze({ ...product, description: DESCRIPTION })),
);
