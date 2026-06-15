# Display Color Swatches On Product Cards

Use this pattern when a product has a variant option named `Color` and Shopify is storing the visual swatch on the option values.

Example admin setup:

```text
Product
  Variants
    Option name: Color
    Values:
      Titanium Grey
      Dark Heather Navy
```

The important Liquid source is:

```liquid
{% assign color_option = product.options_by_name['Color'] %}
```

Then loop through:

```liquid
color_option.values
```

Each `value` can have a Shopify swatch object:

```liquid
value.swatch.color
value.swatch.image
```

## Liquid

Put this inside a product card loop, where `product` exists.

Example locations:

```text
sections/collection.liquid
snippets/product-card.liquid
sections/featured-collection.liquid
```

```liquid
{% assign color_option = product.options_by_name['Color'] %}

<div class="product-swatches" aria-label="Available colors">
  {% for value in color_option.values %}
    {% assign color_label = value.name | default: value %}
    {% assign swatch = value.swatch %}

    <a
      href="{% if value.variant != blank %}{{ value.variant.url }}{% else %}{{ product.url }}{% endif %}"
      class="product-swatch-link"
      title="{{ color_label | escape }}"
      aria-label="{{ product.title | escape }} in {{ color_label | escape }}"
    >
      {% if swatch.image != blank %}
        {{
          swatch.image
          | image_url: width: 48
          | image_tag: class: 'product-swatch product-swatch--image', alt: color_label
        }}
      {% elsif swatch.color != blank %}
        <span
          class="product-swatch"
          style="background-color: {{ swatch.color }};"
        ></span>
      {% else %}
        <span class="product-swatch product-swatch--text">
          {{ color_label | slice: 0 }}
        </span>
      {% endif %}
    </a>
  {% endfor %}
</div>
```

## CSS

Put this in the CSS file for that section/page.

Example:

```text
assets/collection-page.css
```

```css
.product-swatches {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 10px;
}

.product-swatches:empty {
  display: none;
}

.product-swatch-link {
  display: inline-flex;
  width: 24px;
  height: 24px;
  align-items: center;
  justify-content: center;
  border-radius: 999px;
}

.product-swatch-link:hover,
.product-swatch-link:focus-visible {
  outline: 1px solid currentColor;
  outline-offset: 2px;
}

.product-swatch {
  width: 18px;
  height: 18px;
  border-radius: 999px;
  border: 1px solid #ddd;
  display: block;
}

.product-swatch--image {
  object-fit: cover;
}

.product-swatch--text {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: #f4f4f4;
  color: #111;
  font-size: 10px;
  line-height: 1;
  text-transform: uppercase;
}
```

## How It Works

`product.options_by_name['Color']` gets the product option named `Color`.

`color_option.values` gives the color values, like `Titanium Grey` and `Dark Heather Navy`.

`value.swatch` gives the visual swatch connected in Shopify admin.

`swatch.image` is used first because some swatches use an image or pattern.

`swatch.color` is used second for normal color swatches.

The final fallback displays the first letter of the color name, so you can still see that the loop is working even if Shopify does not return a swatch.

## Common Changes

If your option is named differently, change this:

```liquid
{% assign color_option = product.options_by_name['Color'] %}
```

Example:

```liquid
{% assign color_option = product.options_by_name['Colour'] %}
```

or:

```liquid
{% assign color_option = product.options_by_name['Shade'] %}
```

If you want bigger swatches, change the CSS sizes:

```css
.product-swatch-link {
  width: 32px;
  height: 32px;
}

.product-swatch {
  width: 26px;
  height: 26px;
}
```

## Debug Checklist

If swatches do not display:

1. Confirm the product has variants.
2. Confirm the variant option name is exactly `Color`.
3. Confirm each color value has a swatch connected in Shopify admin.
4. Confirm this code is inside a loop where `product` exists.
5. Confirm the CSS file is loaded on the page.

Quick debug output:

```liquid
{% assign color_option = product.options_by_name['Color'] %}

<pre>
Color option: {{ color_option.name }}
Values:
{% for value in color_option.values %}
  - {{ value.name | default: value }}
{% endfor %}
</pre>
```

If the values show but colors do not, the loop is working, but Shopify is not returning `value.swatch.color` or `value.swatch.image`.

## Mental Model

```text
Product
  -> Option: Color
      -> Values: Titanium Grey, Dark Heather Navy
          -> Swatch: color or image
```

So the Liquid path is:

```text
product
  -> options_by_name['Color']
      -> values
          -> value.swatch.color
          -> value.swatch.image
```
