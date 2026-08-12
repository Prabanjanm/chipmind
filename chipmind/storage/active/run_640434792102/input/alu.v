module alu (
    input  [7:0] a,
    input  [7:0] b,
    input  [1:0] op,
    output reg [7:0] y,
    output reg       carry
);

always @(*) begin
    y = 8'b0;
    carry = 1'b0;

    case (op)
        2'b00: {carry, y} = a + b;
        2'b01: {carry, y} = a - b;
        2'b10: y = a & b;
        2'b11: y = a ^ b;
    endcase
end

endmodule
