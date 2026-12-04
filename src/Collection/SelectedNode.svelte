
<script>

    export let selectedNodeId;
    export let graph;
    export let resolver;

    // we want new node to be retrieved from the graph when selectedNodeId changes
    $: node = graph.getNode(selectedNodeId);
    console.log("SELECTED NODE", node);

    $: fullUrl = resolver.resolveNode(node, true);

</script>

<article>
    <strong>ID</strong>: {'id' in node.omeNode ? node.omeNode.id : undefined}<br>
    <strong>Name</strong>: {node.omeNode.name}<br>
    <strong>Type</strong>: {node.omeNode.type}<br>
    {#if node.omeNode.type === 'array'}
      <strong>Index</strong>: {String(node.index)}<br>
    {/if}

    <!-- Show link to fullUrl json and show path if available -->
    {#if 'path' in node.omeNode && node.omeNode.path}
      <strong>File loaded from</strong>: <a href={fullUrl}>{fullUrl}</a><br>
      <strong>Path</strong>: {node.omeNode.path.href} (type: {node.omeNode.path.type})<br>
    {:else}
      <strong>Node in-line in file</strong>: <a href={fullUrl}>{fullUrl}</a><br>
    {/if}

</article>


<style>
    article {
        text-align: left;
    }
</style>