import numpy as np
from PIL import Image
# kleuren per stijl: 4 tonen per terrein, zee van kust naar diep, klif, strand, rivier, weg, brug, heg, perceel, bomen
C={
'boek':dict(gras='c3c491 cfcf9f d9d8ab e3dfb6',akker='e2c47a ead08a f0da9c f5e3ae',zand='ead9b4 f0e2c2 f4e9cf f8f0dc',rots='c9b28a d3bf98 dccba7 e5d7b7',hei='d3b0a0 dcbcab e4c8b6 ecd4c2',hof='e6c6a4 edd2b0 f2dcbc f6e5ca',
 zee='d9c08c dfc897 e4d0a2 e8d6ab ecdcb4',golf='b08f5c',klif='8a6236 7c5630 704c2b 644326 593b22 4e331e 432b1a',schuim='6b4627',schuim2='c9a86c',strand='7a5230',strand2='b99a62',
 oever='8f7a4a a8925a',rivier='2743a8 3557c4 6f8fe0',weg='b5553c c96a4c',brug='5a3a22 7a5230',heg='6b4627',top='e8d9a8',percelen=['e0a93a b9832a 6b4627','c05a42 9c4030 6b4627','9aa866 7e8d50 6b4627'],
 boom=['6b4627 8f9a55 c3c27a','6b4627 b8862f e6bf5c'],den='6b4627 7d8d58 a8b57a',plek='f8f0dc e0cda2 c05a42'),
'delft':dict(gras='dbe7f5 e6eff9 f0f6fc fafcff',akker='c3d7ef d2e2f4 e0ebf8 eef4fc',zand='b9c9de c8d6e8 d6e1ef e3ebf5',rots='a9c1e2 bacee9 cbdbf0 dce8f7',hei='8fafdb a3bfe4 b8cfec cddff4',hof='f0f4fa f7f9fd fdfeff ffffff',
 zee='6f95d6 4a72c0 2f56a8 1f4190 163276',golf='7fa0dc',klif='9fb8e0 86a3d4 6c8cc6 5476b6 4063a6 305295 244284',schuim='ffffff',schuim2='a9c3ec',strand='ffffff',strand2='c3d7ef',
 oever='ffffff d2e2f4',rivier='2f56a8 3f6abf a9c3ec',weg='f08a3c f6a55e',brug='163276 2f56a8',heg='1f4190',top='ffffff',percelen=['f08a3c d9702a 1f4190','2f56a8 6f95d6 1f4190','ffffff a9c3ec 1f4190'],
 boom=['1f4190 4a72c0 a9c3ec','163276 2f56a8 7fa0dc'],den='163276 3f6abf 8fb0e6',plek='ffffff c3d7ef 1f4190'),
'tuin':dict(gras='1f5a50 286a5a 327a63 41896a',akker='5d7a34 6e8b3b 829c45 98ad52',zand='a8552f bb6638 cc7a45 dc9156',rots='4a3a5c 58466a 675378 786288',hei='4a3028 583a2f 684638 7a5444',hof='8a6a2c 9d7b34 b08d3f c5a14d',
 zee='3a8a86 246a72 18505f 123c4e 0d2c3e',golf='4a9a94',klif='5a3a2c 4d3126 412920 36221b 2c1b17 231613 1b1110',schuim='a5dccb',schuim2='4fa89c',strand='c8a24a',strand2='6e8b3b',
 oever='123c4e 1f5a50',rivier='e09a2c f0b440 ffe08a',weg='d8b98a c9a573',brug='6e2f2a 9c4438',heg='0f332f',top='78b56a',percelen=['c8443c 8f2c34 3a1c28','e0b03c b5822c 4a3028','5fae7a 3d8a62 123c38'],
 boom=['0f332f 2f8f7a 7fd0a0','4a1c30 a83a4a f07a62','3a2c18 b07a2c f0c050'],den='0f332f 2a7a6a 58b08c',plek='c99a62 a87a48 5a3a2c'),
'reus':dict(gras='5b6b3c 69794a 788857 879767',akker='7d8a3e 8d9a4a 9ea957 b0ba68',zand='a39a8c b2a99a c1b8a8 cfc7b7',rots='8f8877 9f9886 aea795 beb7a5',hei='5c2a2c 6b3233 7b3c3b 8c4945',hof='cfc4a8 d9cfb5 e3dac2 ece5d0',
 zee='7a6f78 5b515f 443b4b 332b3b 251f2d',golf='6d6170',klif='d8ccb0 c4b698 ac9d82 92846e 786b5b 5f544a 483f3b',schuim='efe8d6',schuim2='8c808a',strand='efe6cc',strand2='c4b698',
 oever='3a1418 5c2a2c',rivier='a11f28 c22f34 ee6a58',weg='d9cba8 c7b68f',brug='efe6cc c4b698',heg='35321f',top='b6c07c',percelen=['b8b04a 959034 4a4726','7d8a3e 5f6c30 35321f','8c4945 6b3233 3a1418'],
 boom=['2a3320 4f6a34 86a04c','3a1418 8a2a30 cf5a4c'],den='2a3320 4a5f38 7a8f56',plek='cfc4a8 aea183 5c4a3a'),
'kermis':dict(gras='1f7f7c 278f8a 31a097 44b0a4',akker='e8a63a efb54a f5c45c fad474',zand='ecd9ae f2e2bd f7ebcd fbf3dd',rots='b8433c c8504400 d65f4e e2735e'.replace('00',''),hei='5a2f63 6a3973 7b4583 8d5495',hof='d9412f e4523c ed664c f47c60',
 zee='3c4f9a 2b3a80 1f2b68 172052 10173e',golf='5f74c4',klif='c8352c f7ebcd c8352c b52d28 f0dfba b52d28 7a1f24',schuim='ffe9a0',schuim2='5f74c4',strand='ffd45a',strand2='f7ebcd',
 oever='f7ebcd 1f7f7c',rivier='4fc3e0 7fd8ea ffffff',weg='f7ebcd ead3a2',brug='c8352c f7ebcd',heg='2a1a3c',top='ffd45a',percelen=['d9412f f7ebcd 2a1a3c','f5c45c e08a2c 2a1a3c','4fc3e0 f7ebcd 2a1a3c'],
 boom=['5a1a20 d9412f ff9a80','143c50 2fa39b 9fe6d8','6a4a10 f0b23a fff0a0'],den='143c50 1f7f7c 6fd0c0',plek='fbf3dd ead3a2 d9412f'),
}
def sprite(stijl,n):
    a=np.array(Image.open(f'st/{stijl}-{n}.png').convert('RGBA'))
    if stijl=='boek' and n=='kasteel':  # groene grondtegel eraf
        from knip import peel,snij
        a=peel(snij(a,(13,72),(48,89),(84,72)),55)
    if stijl=='delft' and n in('boer','zand','stad'):
        l=a[...,:3]@np.array([.3,.59,.11]);p=np.array([[int(h[i:i+2],16) for i in(0,2,4)] for h in '10235c 1f4190 3f6abf 7fa0dc c3d7ef ffffff'.split()])
        a[...,:3]=p[np.clip(((l/255)**.8*6.6).astype(int),0,5)]
    return a
