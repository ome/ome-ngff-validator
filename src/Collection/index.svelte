<script>
  import { NGFFResolver } from "../graph/resolver";
  import { NGFFGraph } from "../graph/graph";

  import Node from "./Node.svelte";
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
    return hierarchy.descendants()[0].data;
  }

  const promise = graph.loadRoot();
</script>

<div class="collection-node">
  {#await promise}
    <div>loading...</div>
  {:then data}
    <Node node={topNode()} {graph} {selectedNodeId} />
  {:catch error}
    <div>Error: {error.message}</div>
  {/await}
</div>
