import ProductForm from "../components/products/ProductForm";
import useProductForm from "../hooks/useProductForm";

function AddProduct() {
  const form = useProductForm();

  return <ProductForm form={form} />;
}

export default AddProduct;