const productGrid = document.getElementById("product-grid");
const catalogState = document.getElementById("catalog-state");
const productForm = document.getElementById("product-form");
const formMessage = document.getElementById("form-message");
const submitButton = document.getElementById("submit-button");
const refreshButton = document.getElementById("refresh-button");
const productCount = document.getElementById("product-count");
const averagePrice = document.getElementById("average-price");
const latestProduct = document.getElementById("latest-product");
const apiStatusText = document.getElementById("api-status-text");
const cardTemplate = document.getElementById("product-card-template");

const formatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});

function setFormMessage(message, type = "") {
  formMessage.textContent = message;
  formMessage.className = `form-message ${type}`.trim();
}

function updateMetrics(products) {
  productCount.textContent = String(products.length);

  if (!products.length) {
    averagePrice.textContent = formatter.format(0);
    latestProduct.textContent = "Aucun";
    return;
  }

  const total = products.reduce((sum, product) => sum + Number(product.price || 0), 0);
  const latest = [...products].sort(
    (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
  )[0];

  averagePrice.textContent = formatter.format(total / products.length);
  latestProduct.textContent = latest.name || "Unnamed";
}

function createProductCard(product, index) {
  const fragment = cardTemplate.content.cloneNode(true);
  const card = fragment.querySelector(".product-card");
  const name = fragment.querySelector(".product-name");
  const price = fragment.querySelector(".product-price");
  const date = fragment.querySelector(".product-date");
  const deleteButton = fragment.querySelector(".delete-button");

  card.style.animationDelay = `${index * 80}ms`;
  name.textContent = product.name;
  price.textContent = formatter.format(Number(product.price || 0));

  const createdDate = product.createdAt
    ? new Date(product.createdAt).toLocaleString()
    : "Creation date unavailable";

  date.textContent = `Cree le ${createdDate}`;

  deleteButton.addEventListener("click", async () => {
    deleteButton.disabled = true;
    deleteButton.textContent = "Suppression...";

    try {
      const response = await fetch(`/products/${product._id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || "La suppression a echoue");
      }

      await loadProducts();
      setFormMessage("Produit supprime avec succes.", "success");
    } catch (error) {
      deleteButton.disabled = false;
      deleteButton.textContent = "Supprimer";
      setFormMessage(error.message, "error");
    }
  });

  return fragment;
}

async function loadProducts() {
  catalogState.textContent = "Chargement des produits...";
  apiStatusText.textContent = "Synchronisation...";
  productGrid.innerHTML = "";

  try {
    const response = await fetch("/products");

    if (!response.ok) {
      throw new Error("Impossible de charger les produits");
    }

    const products = await response.json();
    apiStatusText.textContent = "API connectee";
    updateMetrics(products);

    if (!products.length) {
      catalogState.textContent = "Aucun produit pour le moment. Ajoutez-en un.";
      return;
    }

    catalogState.textContent = `${products.length} produit${products.length > 1 ? "s" : ""} dans le catalogue.`;
    products.forEach((product, index) => {
      productGrid.appendChild(createProductCard(product, index));
    });
  } catch (error) {
    catalogState.textContent = error.message;
    apiStatusText.textContent = "API indisponible";
    updateMetrics([]);
  }
}

productForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  submitButton.disabled = true;
  submitButton.textContent = "Ajout...";
  setFormMessage("Creation du produit...", "");

  const formData = new FormData(productForm);
  const payload = {
    name: formData.get("name"),
    price: Number(formData.get("price")),
  };

  try {
    const response = await fetch("/products", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data.message || "Impossible de creer le produit");
    }

    productForm.reset();
    setFormMessage(`"${data.name}" a ete ajoute avec succes.`, "success");
    await loadProducts();
  } catch (error) {
    setFormMessage(error.message, "error");
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = "Ajouter le Produit";
  }
});

refreshButton.addEventListener("click", () => {
  loadProducts();
});

loadProducts();
