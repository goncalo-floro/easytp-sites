"use strict";
// Os passos do tutorial de cada aba: [onde está a luz, título, texto, o que fazer antes]. Quem os mostra é tutorial.js.
function tutorialSteps() {
  const at = selector => () => document.querySelector(selector), close = () => { App.block = null; refresh(); };
  return {
    content: [
      [at("#tabs"), L("Vamos fazer um site", "Let's make a website"), L("Já tens um exemplo pronto. Só tens de o trocar pelo teu.", "There's a ready example. Just replace it with your own."), close],
      [at("#look-box"), L("Isto é o site a sério", "This is the real site"), L("Carrega em qualquer parte dele para a mudares.", "Click any part of it to change it.")],
      [at(".blocks"), L("Os blocos da página", "The page's blocks"), L("Arrasta-os para mudar a ordem, ou junta outros.", "Drag them to change the order, or add more."), close],
      [at(".pages"), L("As páginas", "The pages"), L("A primeira é a entrada. O + faz mais uma.", "The first is the entrance. The + makes another.")],
      [at("#look-bar"), L("Línguas e tamanhos", "Languages and sizes"), L("Escolhe a língua em que escreves, e vê como fica no telemóvel.", "Choose the language you write in, and see it on a phone.")],
      [at("#create"), L("Exportar", "Export"), L("HTML simples, React, Vue ou Astro. O teu trabalho guarda-se sozinho.", "Plain HTML, React, Vue or Astro. Your work saves itself.")]
    ],
    style: [
      [at(".looks"), L("Seis estilos", "Six styles"), L("Experimenta à vontade: os textos não mudam.", "Try them freely: your texts don't change.")],
      [() => document.querySelectorAll("#panel section")[1], L("As tuas cores", "Your colors"), L("Escolhe a principal, e o resto acerta-se para se ler bem.", "Choose the main one, and the rest adjusts to stay readable.")],
      [at(".motion"), L("Dar-lhe vida", "Bring it to life"), L("Escolhe como os blocos aparecem. Em cada bloco também podes pôr formas que se mexem.", "Choose how blocks come in. In each block you can also add shapes that move.")]
    ],
    site: [
      [() => document.querySelectorAll("#panel section")[0], L("O que é do site todo", "What belongs to the whole site"), L("O nome, uma frase e o rodapé.", "The name, a sentence and the footer.")],
      [at("#languages"), L("Mais línguas", "More languages"), L("Liga as que quiseres. Aparece logo o que falta traduzir.", "Turn on the ones you want. You'll see what's left to translate.")]
    ]
  };
}
