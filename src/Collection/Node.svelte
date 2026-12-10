
<script>

  export let node;
  export let graph;
  export let selectedNodeId;

  let expanded = !node.collapsed;
  console.log("Node", node)

  async function loadChildren() {
    if (!node.loaded) {
        await graph.loadNode(node);
    }
    // When loaded, we want nodes to start off collapsed
    return graph.getChildren(node).map(child => 
    { 
      child.collapsed = true;
      return child;
    });
  }

  async function selectNode() {
    if (node.omeNode.type === 'array') {
      // for arrays, selecting the node also loads it (before selecting)
      await graph.loadNode(node);
    }
    graph.signalNodeSelected(node);
  }

  function toggleExpanded() {
    expanded = !expanded;
    // save state to the node
    node.collapsed = !expanded;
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
  <div class="node"class:selected={node.id === selectedNodeId}>
    {#if hasChildren()} 
      <button class="expand-button" on:click={toggleExpanded} aria-expanded={expanded}></button>
    {/if}

    <button class="select-button" on:click={selectNode}>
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

  .node {
    text-align: left;
    margin: 2px;
    padding: 2px;
    border-radius: 3px;
    display: flex;
    align-items: center;
    flex-direction: row;
  }

  .select-button {
    flex: 1 1 auto;
    text-align: left;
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
