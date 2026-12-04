
<script>

  export let node;
  export let graph;
  export let selectedNodeId;

  let expanded = false;

  console.log("Node", node)

  async function loadChildren() {
    if (!node.loaded) {
        await graph.loadNode(node);
    }
    return graph.getChildren(node);
  }

  function selectNode() {
    graph.signalNodeSelected(node);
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

  <!-- if node.selected, add selected class to div -->
  <div class:selected={node.id === selectedNodeId}>
    {#if hasChildren()} 
      <button class="expand-button" on:click={() => expanded = !expanded} aria-expanded={expanded}></button>
    {/if}

    <button on:click={selectNode}>
      {node.omeNode.name || ('id' in node.omeNode ? node.omeNode.id : 'path' in node.omeNode ? node.omeNode.path.href : node.index)}
    </button>
  </div>

  {#if expanded}
    {#await promise}
      <div>loading...</div>
    {:then children}
      <ul>
        {#each children as child}
          <svelte:self node={child} {graph} {selectedNodeId} />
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

  .expand-button::after {
    content: "▼ ";
    margin-right: 3px;
    transition: transform .2s;
    display: inline-block;
    transform: rotate(-90deg);
  }
  button[aria-expanded="true"]::after {
    transform: rotate(0deg);
  }
  div.selected {
    background-color: #b3d4fc;
  }
</style>
