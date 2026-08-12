module alu (
    input  [7:0] a,
    input  [7:0] b,
    input  [1:0] op,
    output [7:0] y,
    output       carry
);

    wire [7:0] b_mux = b ^ {8{op[0]}};
    wire [8:0] arith = a + b_mux + op[0];

    wire [7:0] logic_res = op[0] ? (a ^ b) : (a & b);

    assign y = op[1] ? logic_res : arith[7:0];
    assign carry = ~op[1] & (arith[8] ^ op[0]);

endmodule
