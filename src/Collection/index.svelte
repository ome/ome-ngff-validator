<script>
  import { NGFFResolver } from "../graph/resolver";
  import { NGFFGraph } from "../graph/graph";

  import Node from "./Node.svelte";
  import SelectedNode from "./SelectedNode.svelte";
  export let rootAttrs;
  export let source;

  let selectedNodeId = null;

  let signaller = {
    signalLoading: (loading) => {
      console.log(`Loading: ${loading}`);
    },
    signalError: (err) => {
      console.error(err);
    },
    signalNodeSelected: (node) => {
      selectedNodeId = node.id;
    },
  };

  const resolver = new NGFFResolver(source);
  const graph = new NGFFGraph(signaller, resolver);

  function topNode() {
    const hierarchy = graph.getHierarchy();
    if (!hierarchy) {
      return [];
    }
    selectedNodeId = hierarchy.descendants()[0].data.id;
    return hierarchy.descendants()[0].data;
  }

  const promise = graph.loadRoot();
</script>

<article>
  {#await promise}
    <div>loading...</div>
  {:then data}
    <ul>
      <Node node={topNode()} {graph} {selectedNodeId} />
    </ul>
  {:catch error}
    <div>Error: {error.message}</div>
  {/await}
</article>

{#if selectedNodeId}
  <SelectedNode {selectedNodeId} {graph} {resolver} />
{/if}

<style>
  ul {
    list-style-type: none;
  }
</style>