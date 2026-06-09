<template>
<div class="loading-wrap">
    <div>
        <img src="https://on-doc.kr/mobile/image/loading.gif" alt="Loading 이미지">
    </div>
</div>
</template>

<style scoped>
.loading-wrap {
    z-index: 100000002;
    position: absolute;
    display: flex;
    top: 0; 
    left: 0;
    width: 100%;
    height: 100%;
    background-color: #fff;
    opacity: 0.5;

    align-items: center;

    div {
        text-align: center;
        flex: 1 1 auto;
    }
}
</style>