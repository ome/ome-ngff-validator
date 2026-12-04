
<script>

  export let node;
  export let graph;

  let expanded = false;

  console.log("Node", node)

  async function loadChildren() {
    console.log(`Loading children for node: ${node.omeNode.name}`);
    // sleep a second to simulate loading delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    if (!node.loaded) {
        await graph.loadNode(node);
    }
    return graph.getChildren(node);
  }

  function hasChildren() {
    if (node.omeNode.type === 'array') {
      return false;
    }
    return true;
  }

  // we only want to start loading when the node is expanded for the first time
  let promise;
  $: if (expanded && !promise) {
    promise = loadChildren();
  }

</script>

<li>
  {#if hasChildren()} 
    <button on:click={() => expanded = !expanded} aria-expanded={expanded}></button>
  {/if}
    {node.omeNode.name || ('id' in node.omeNode ? node.omeNode.id : 'path' in node.omeNode ? node.omeNode.path.href : node.index)}

    {#if expanded}
      {#await promise}
        <div>loading...</div>
      {:then children}
        <ul>
          {#each children as child}
            <svelte:self node={child} {graph} />
          {/each}
        </ul>
      {:catch error}
        <div>Error: {error.message}</div>
      {/await}
    {/if}
</li>

<style>
  ul {
    list-style-type: none;
    padding-left: 1em;
  }

  button::after {
    content: "▼ ";
    margin-right: 3px;
    transition: transform .2s;
    display: inline-block;
    transform: rotate(-90deg);
  }
  button[aria-expanded="true"]::after {
    transform: rotate(0deg);
  }
</style>
