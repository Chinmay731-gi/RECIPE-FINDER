const searchInput = document.getElementById("search");
const searchBtn = document.getElementById("searchBtn");
const mealsContainer = document.getElementById("meals");
const resultHeading = document.getElementById("result-heading");
const errorContainer = document.getElementById("error-container");
const mealDetails = document.getElementById("meal-details");
const mealDetailsContent = document.querySelector(".meal-details-content");
const backBtn = document.getElementById("back-Btn");

const BASE_URL = "https://www.themealdb.com/api/json/v1/1/";
const SEARCH_URL = `${BASE_URL}search.php?s=`;
const LOOKUP_URL = `${BASE_URL}lookup.php?i=`;

const cache = new Map();

searchBtn.addEventListener("click", searchMeals);
mealsContainer.addEventListener("click", handleMealClick);
backBtn.addEventListener("click", () => mealDetails.classList.add("hidden"));
searchInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") searchMeals();
});

async function searchMeals() {
  const searchTerm = searchInput.value.trim().toLowerCase();

  if (!searchTerm) {
    showError("Please enter a search term");
    return;
  }

  resultHeading.innerHTML = `Loading... <i class="fas fa-spinner fa-spin"></i>`;
  mealsContainer.innerHTML = "";
  errorContainer.classList.add("hidden");

  try {
    if (cache.has(searchTerm)) {
      const cachedMeals = cache.get(searchTerm);
      displayMeals(cachedMeals);
      resultHeading.textContent = `Search results for "${searchTerm}":`;
      return;
    }

    const response = await fetch(`${SEARCH_URL}${searchTerm}`);
    const data = await response.json();

    if (!data.meals) {
      showError(`No recipes found for "${searchTerm}". Try another search term!`);
      return;
    }

    cache.set(searchTerm, data.meals);

    resultHeading.textContent = `Search results for "${searchTerm}":`;
    displayMeals(data.meals);
    searchInput.value = "";
  } catch (error) {
    showError("Something went wrong. Please try again later.");
  }
}

function displayMeals(meals) {
  const html = meals
    .map(
      (meal) => `
      <div class="meal" data-meal-id="${meal.idMeal}">
        <img src="${meal.strMealThumb}" alt="${meal.strMeal}">
        <div class="meal-info">
          <h3 class="meal-title">${meal.strMeal}</h3>
          ${meal.strCategory ? `<div class="meal-category">${meal.strCategory}</div>` : ""}
        </div>
      </div>
    `
    )
    .join("");

  mealsContainer.innerHTML = html;
}

async function handleMealClick(e) {
  const mealEl = e.target.closest(".meal");
  if (!mealEl) return;

  const mealId = mealEl.getAttribute("data-meal-id");

  try {
    resultHeading.innerHTML = `Loading details... <i class="fas fa-spinner fa-spin"></i>`;
    const response = await fetch(`${LOOKUP_URL}${mealId}`);
    const data = await response.json();

    if (data.meals && data.meals[0]) {
      const meal = data.meals[0];

      const ingredients = [];
      for (let i = 1; i <= 20; i++) {
        const ingredient = meal[`strIngredient${i}`];
        const measure = meal[`strMeasure${i}`];
        if (ingredient && ingredient.trim() !== "") {
          ingredients.push({ ingredient, measure });
        }
      }

      mealDetailsContent.innerHTML = `
        <img src="${meal.strMealThumb}" alt="${meal.strMeal}" class="meal-details-img">
        <h2 class="meal-details-title">${meal.strMeal}</h2>
        <div class="meal-details-category">
          <span>${meal.strCategory || "Uncategorized"}</span>
        </div>
        <div class="meal-details-instructions">
          <h3>Instructions</h3>
          <p>${meal.strInstructions}</p>
        </div>
        <div class="meal-details-ingredients">
          <h3>Ingredients</h3>
          <ul class="ingredients-list">
            ${ingredients
              .map(
                (item) => `
              <li><i class="fas fa-check-circle"></i> ${item.measure} ${item.ingredient}</li>
            `
              )
              .join("")}
          </ul>
        </div>
        ${
          meal.strYoutube
            ? `
          <a href="${meal.strYoutube}" target="_blank" class="youtube-link">
            <i class="fab fa-youtube"></i> Watch Video
          </a>
        `
            : ""
        }
      `;

      mealDetails.classList.remove("hidden");
      resultHeading.textContent = "";
      mealDetails.scrollIntoView({ behavior: "smooth" });
    }
  } catch (error) {
    showError("Could not load recipe details. Please try again later.");
  }
}

function showError(msg) {
  resultHeading.textContent = "";
  errorContainer.textContent = msg;
  errorContainer.classList.remove("hidden");
}
