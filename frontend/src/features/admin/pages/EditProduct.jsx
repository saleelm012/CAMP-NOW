import { useParams } from "react-router-dom";
import ProductForm from "../components/products/ProductForm";
import useProductForm from "../hooks/useProductForm";

function EditProduct() {
  const { id } = useParams();

  const form = useProductForm(id);

  return <ProductForm form={form} />;
}

export default EditProduct;