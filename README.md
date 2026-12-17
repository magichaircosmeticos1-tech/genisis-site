# Tema Shopify — Genisis Nutrition

Este branch é o tema da loja na Shopify, ligado pela integração Shopify ↔ GitHub.
Tudo que for salvo aqui aparece no tema da loja, e o que for editado no editor da Shopify volta pra cá.

- `layout/theme.liquid` — cabeçalho, menu, rodapé e janela do produto
- `templates/index.liquid` — home com as abas Nutrition, Nutracêuticos e Kits & Ofertas
- `templates/product.liquid`, `cart.liquid`, `search.liquid` — página do produto, carrinho e busca
- `snippets/card.liquid` — card de produto no padrão Genisis

As abas usam as tags dos produtos: `nutrition`, `nutraceuticos`, `kits`, `outlet`. A tag `Vence dd/mm` mostra o selo de validade.
