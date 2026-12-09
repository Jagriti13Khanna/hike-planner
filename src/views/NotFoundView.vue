<template>
  <div class="nf">
    <h1 tabindex="-1">Off trail</h1>
    <p>We couldn't find that page or hike.</p>
    <RouterLink to="/" class="btn btn-primary">Back to all hikes</RouterLink>
  </div>
</template>

<style scoped>
.nf {
  display: grid;
  justify-items: start;
  gap: 12px;
  padding-block: 40px;
}
p {
  margin: 0;
}
</style>
